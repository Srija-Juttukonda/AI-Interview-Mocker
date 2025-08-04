/** @type { import("drizzle-kit").Config } */
export default {
  schema: "./utils/schema.js",
  dialect: 'postgresql',
  dbCredentials: {
    url: 'postgresql://neondb_owner:npg_84epqPZztfFG@ep-gentle-hill-aem5db5e-pooler.c-2.us-east-2.aws.neon.tech/AI-INTERVIEW_MOCKER?sslmode=require&channel_binding=require',
  }
};
