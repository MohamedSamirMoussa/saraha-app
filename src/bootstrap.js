import { DBconnection } from "./DB/DBconnection/DBconnection.js";
import { authRouter } from "./modules/authModule/authModule.controller.js";
import { messageRouter } from "./modules/messageModule/message.controller.js";
import { userRouter } from "./modules/userModule/user.controller.js";

const bootstrap = (app, express) => {
  app.use(express.json());

  // Roots

  app.use("/auth", authRouter);

  app.use("/users", userRouter);
  app.use("/messages", messageRouter);


  // DB
  DBconnection();

  // Global Error handling in Express 5

  app.use((err, req, res, next) => {
    res.status(err.cause || 500).json({
      message: err.message,
      status: err.cause || 500,
      stack: err.stack,
    });
  });
  // Server running

  app.listen(3000, (err) => {
    if (err) {
      return console.log(`Server error`);
    }

    return console.log(`Server running`);
  });
};
export default bootstrap;
