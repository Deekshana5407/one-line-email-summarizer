"""
MongoDB Atlas Database Manager for One-Line Email Summarizer.
Supports:
- MongoDB Atlas connection (mongodb+srv://...)
- Local MongoDB fallback
- Embedded in-memory store fallback with sample data so the app runs immediately
- Dynamic runtime URI testing and switching
"""

import os
import time
import logging
from typing import List, Dict, Any, Optional
from datetime import datetime
import json
import re
from dotenv import load_dotenv

load_dotenv()

logger = logging.getLogger("oles.database")

class DatabaseManager:
    def __init__(self):
        self.uri = os.getenv("MONGODB_URI", "mongodb://localhost:27017/oles")
        self.client = None
        self.db = None
        self.is_connected = False
        self.is_atlas = "mongodb+srv" in self.uri or "mongodb.net" in self.uri
        self.connection_error = None
        self.in_memory_store: Dict[str, List[Dict[str, Any]]] = {
            "users": [],
            "emails": [],
            "summaries": [],
            "feedback": [],
            "engagement_logs": [],
            "system_config": []
        }
        self.storage_file = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "local_db.json"))
        self._load_from_disk()
        self.connect()

    def _load_from_disk(self):
        try:
            if os.path.exists(self.storage_file):
                with open(self.storage_file, "r", encoding="utf-8") as f:
                    data = json.load(f)
                    for k, v in data.items():
                        if k in self.in_memory_store:
                            self.in_memory_store[k] = v
                logger.info(f"Loaded persistent local store with {len(self.in_memory_store.get('users', []))} users.")
        except Exception as e:
            logger.warning(f"Could not load local_db.json: {e}")

    def _save_to_disk(self):
        try:
            os.makedirs(os.path.dirname(self.storage_file), exist_ok=True)
            with open(self.storage_file, "w", encoding="utf-8") as f:
                json.dump(self.in_memory_store, f, indent=2, default=str)
        except Exception as e:
            logger.warning(f"Could not save local_db.json: {e}")

    def connect(self, new_uri: Optional[str] = None):
        if new_uri:
            self.uri = new_uri
            self.is_atlas = "mongodb+srv" in new_uri or "mongodb.net" in new_uri

        try:
            import pymongo
            timeout_ms = 4000 if self.is_atlas else 2500
            self.client = pymongo.MongoClient(
                self.uri,
                serverSelectionTimeoutMS=timeout_ms,
                connectTimeoutMS=timeout_ms
            )
            # Ping
            self.client.admin.command('ping')
            db_name = "oles"
            if "/" in self.uri.split("?")[0]:
                parts = self.uri.split("?")[0].rstrip("/").split("/")
                if len(parts) > 3 and parts[-1]:
                    db_name = parts[-1]
            self.db = self.client[db_name]
            self.is_connected = True
            self.connection_error = None
            logger.info(f"Connected to MongoDB successfully: {self.uri} (Atlas: {self.is_atlas})")
            self._create_indexes()
        except Exception as e:
            self.is_connected = False
            self.connection_error = str(e)
            self.client = None
            self.db = None
            logger.warning(f"MongoDB connection unestablished ({e}). Falling back to active in-memory database store.")

    def _create_indexes(self):
        if not self.is_connected or self.db is None:
            return
        try:
            # Compound & text indexes as per SRS
            self.db.summaries.create_index([("emailId", 1)], unique=True)
            self.db.summaries.create_index([("userId", 1), ("priorityScore", -1)])
            self.db.summaries.create_index([("userId", 1), ("category", 1)])
            # Text index for Smart Search (REQ-23)
            self.db.summaries.create_index([
                ("subject", "text"),
                ("oneLineSummary", "text"),
                ("keywords", "text"),
                ("senderName", "text")
            ])
        except Exception as err:
            logger.warning(f"Index creation notice: {err}")

    def get_status(self) -> Dict[str, Any]:
        return {
            "connected": self.is_connected,
            "is_atlas": self.is_atlas,
            "uri_masked": self._mask_uri(self.uri),
            "database_name": "oles" if self.is_connected else "in-memory (active)",
            "error": self.connection_error,
            "counts": {
                "emails": self.count("emails"),
                "summaries": self.count("summaries"),
                "feedback": self.count("feedback")
            }
        }

    def _mask_uri(self, uri: str) -> str:
        if "@" in uri:
            prefix = uri.split("@")[0]
            suffix = uri.split("@")[1]
            if "://" in prefix:
                scheme, creds = prefix.split("://")
                masked_creds = creds.split(":")[0] + ":****"
                return f"{scheme}://{masked_creds}@{suffix}"
        return uri

    # --- Generic Operations ---

    def count(self, collection_name: str) -> int:
        if self.is_connected and self.db is not None:
            try:
                return self.db[collection_name].count_documents({})
            except Exception:
                pass
        return len(self.in_memory_store.get(collection_name, []))

    def insert_one(self, collection_name: str, doc: Dict[str, Any]) -> Dict[str, Any]:
        doc_copy = dict(doc)
        if "id" not in doc_copy and "_id" not in doc_copy:
            doc_copy["id"] = f"{collection_name}_{int(time.time()*1000)}"
        elif "id" not in doc_copy and "_id" in doc_copy:
            doc_copy["id"] = str(doc_copy["_id"])

        if self.is_connected and self.db is not None:
            try:
                self.db[collection_name].insert_one(doc_copy)
                return doc_copy
            except Exception as e:
                logger.error(f"Atlas insert failed: {e}")

        # In-memory store
        self.in_memory_store.setdefault(collection_name, []).append(doc_copy)
        self._save_to_disk()
        return doc_copy

    def find(self, collection_name: str, query: Optional[Dict[str, Any]] = None, limit: int = 50) -> List[Dict[str, Any]]:
        query = query or {}
        if self.is_connected and self.db is not None:
            try:
                # Support case-insensitive query for email in MongoDB
                mongo_query = dict(query)
                if "email" in mongo_query and isinstance(mongo_query["email"], str):
                    mongo_query["email"] = {"$regex": f"^{re.escape(mongo_query['email'].strip())}$", "$options": "i"}
                cursor = self.db[collection_name].find(mongo_query).limit(limit)
                docs = []
                for d in cursor:
                    if "_id" in d and "id" not in d:
                        d["id"] = str(d["_id"])
                    if "_id" in d:
                        del d["_id"]
                    docs.append(d)
                return docs
            except Exception as e:
                logger.error(f"Atlas query failed: {e}")

        # In-memory filtering
        results = []
        for item in self.in_memory_store.get(collection_name, []):
            match = True
            for k, v in query.items():
                if k == "email" and isinstance(v, str):
                    if str(item.get("email", "")).lower().strip() != v.lower().strip():
                        match = False
                        break
                elif item.get(k) != v:
                    match = False
                    break
            if match:
                results.append(dict(item))
            if len(results) >= limit:
                break
        return results

    def find_one(self, collection_name: str, query: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        docs = self.find(collection_name, query, limit=1)
        return docs[0] if docs else None

    def update_one(self, collection_name: str, query: Dict[str, Any], update_fields: Dict[str, Any]) -> bool:
        if self.is_connected and self.db is not None:
            try:
                mongo_query = dict(query)
                if "email" in mongo_query and isinstance(mongo_query["email"], str):
                    mongo_query["email"] = {"$regex": f"^{re.escape(mongo_query['email'].strip())}$", "$options": "i"}
                self.db[collection_name].update_one(mongo_query, {"$set": update_fields})
            except Exception:
                pass

        updated = False
        for item in self.in_memory_store.get(collection_name, []):
            match = True
            for k, v in query.items():
                if k == "email" and isinstance(v, str):
                    if str(item.get("email", "")).lower().strip() != v.lower().strip():
                        match = False
                        break
                elif item.get(k) != v:
                    match = False
                    break
            if match:
                item.update(update_fields)
                updated = True
        if updated:
            self._save_to_disk()
        return updated

    def count(self, collection_name: str, query: Optional[Dict[str, Any]] = None) -> int:
        docs = self.find(collection_name, query or {}, limit=10000)
        return len(docs)


db_manager = DatabaseManager()
