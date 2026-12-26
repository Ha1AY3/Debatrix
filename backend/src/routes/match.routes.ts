import express from "express";
import { authUser } from "../middleware/auth.middleware.js";
import { createMatch, deleteMatch, getMatchById, getMatchHistory, getRandomTopic, startAftermath } from "../controllers/match.controller.js";

const matchRouter = express.Router();

matchRouter.post("/create", authUser, createMatch);

matchRouter.post("/:matchId/aftermath", authUser, startAftermath);

matchRouter.get("/random", getRandomTopic);

matchRouter.get("/history", authUser, getMatchHistory);

matchRouter.get("/fetch/:matchId", authUser, getMatchById);

matchRouter.delete("/delete/:matchId", authUser, deleteMatch)

export default matchRouter;