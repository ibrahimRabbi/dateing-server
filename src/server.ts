import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import { envData } from './app/config/config'
import { globalErrorHandler } from './app/middleware/globalError'
import { notFound } from './app/middleware/notFound'
import { router } from './app/router'
import { SubscriptionWillBeExpired } from './app/helper/subscriptionAutoExpired';
import http from 'http'
import { Server } from 'socket.io'
import { conversationController } from './app/modules/conversation/conversation.controller'
import { firebaseAdmin } from './app/config/firebase'
import userModel from './app/modules/user/user.model'
 


const app = express()
const httpServer = http.createServer(app)
export const io = new Server(httpServer, {
  cors: {
    origin: ['https://dashboard.miloproductionslinkdatingapp.com', 'http://localhost:5173'],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    credentials: true,
  }
});


app.use(cors({
  origin: ['https://dashboard.miloproductionslinkdatingapp.com', 'http://localhost:5173'],
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  credentials: true,
}))
app.use(express.json())
app.use('/api/v1', router)




async function main() {
  await mongoose.connect(envData.databaseUrl as string);

  SubscriptionWillBeExpired()


  io.on('connection', async (socket) => {
    try {
      const userId = socket.handshake.query.userId as string;

      console.log("A user connected with userId:", userId, "socketId:", socket.id);

      if (userId) {
        socket.join(userId);
        console.log(`User ${userId} joined their personal room: ${userId}`);

        await userModel.findByIdAndUpdate(
          userId,
          { isActive: true },
          { runValidators: true, context: "query" }
        );
      }

      conversationController(io, socket)

      socket.on('disconnect', async () => {
        try {
          if (userId) {
            await userModel.findByIdAndUpdate(
              userId,
              { isActive: false },
              { runValidators: true, context: "query" }
            );
          }
          console.log("A user disconnected:", userId);
        } catch (err) {
          console.error("Error on disconnect update:", err);
        }
      });

    } catch (err: any) {
      console.log(err)
    }
  });


  httpServer.listen(envData.port, () => {
    console.log(`server in running on ${envData.port}`)
  })

}


app.use(globalErrorHandler)
app.use(notFound)


main()




//   try {
//     if (userId) {
//       await userModel.findByIdAndUpdate(
//         userId,
//         { isActive: false },
//         { runValidators: true, context: "query" }
//       );
//     }
//     console.log("A user disconnected:", userId);
//   } catch (err) {
//     console.error("Error on disconnect update:", err);
//   }
// });