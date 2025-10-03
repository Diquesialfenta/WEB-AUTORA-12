import "dotenv/config";
import express from "express";
import cors from "cors";
import { handleDemo } from "./routes/demo";
import { listWorks, getWorkBySlug, createWork, deleteWork } from "./routes/works";

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Example API routes
  // Helper to register endpoints on both base paths: /api/* and Netlify's /.netlify/functions/api/*
  const register = (method: "get" | "post" | "delete", path: string, handler: any) => {
    (app as any)[method](`/api${path}`, handler);
    (app as any)[method](`/.netlify/functions/api${path}`, handler);
  };

  register("get", "/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  register("get", "/demo", handleDemo);

  // Works API
  register("get", "/works", listWorks);
  register("get", "/works/:slug", getWorkBySlug);
  register("post", "/works", createWork);
  register("delete", "/works/:id", deleteWork);

  return app;
}
