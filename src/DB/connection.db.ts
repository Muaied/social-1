import express from "express";
import mongoose from "mongoose";
import { DB_URI } from "../config";
import { cacheService } from "../common/service";

export const bootstrapDB = async (app: express.Application, port: number) => {
  try {
    await mongoose.connect(DB_URI, { serverSelectionTimeoutMS: 30000 });
    console.log(`DB connected `);
    await cacheService.connect();
    app.listen(port, () => console.log(`Example app listening on port ${port}`));
  } catch (error) {
    console.log(`Fail to connect on DB`, error);
  }
};
