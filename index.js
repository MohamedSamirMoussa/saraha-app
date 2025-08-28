import express from "express";
import cors from 'cors'
import bootstrap from "./src/bootstrap.js";
import "dotenv/config";
const app = express();
app.use(cors())

bootstrap(app, express);
