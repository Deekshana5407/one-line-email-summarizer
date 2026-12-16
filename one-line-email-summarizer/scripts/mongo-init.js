// Runs once on first container start. Indexes are created by Spring Data (auto-index-creation).
db = db.getSiblingDB("oles");
db.system_config.insertMany([
  { key: "summary.maxWords", value: "20", description: "Max words in one-line summary", updatedBy: "system", updatedAt: new Date() },
  { key: "confidence.reviewThreshold", value: "0.55", description: "Below this, flag Needs Review", updatedBy: "system", updatedAt: new Date() },
  { key: "sync.intervalMinutes", value: "5", description: "Background sync interval", updatedBy: "system", updatedAt: new Date() },
  { key: "email.ttlDays", value: "30", description: "Retention for cleaned email bodies", updatedBy: "system", updatedAt: new Date() },
  { key: "ai.summarizerModel", value: "sshleifer/distilbart-cnn-12-6", description: "Active summarizer", updatedBy: "system", updatedAt: new Date() }
]);
