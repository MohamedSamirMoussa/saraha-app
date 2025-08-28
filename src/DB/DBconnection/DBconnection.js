import mongoose from "mongoose";

export const DBconnection = () => {
  mongoose.connect(process.env.URI)
  .then(()=>{
    console.log("DB connect successfully");
  })
  .catch((err)=>{
    console.log(`DB connection failed => ${err}`);
  })
  ;
};
