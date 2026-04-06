"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.io = void 0;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const mongoose_1 = __importDefault(require("mongoose"));
const config_1 = require("./app/config/config");
const globalError_1 = require("./app/middleware/globalError");
const notFound_1 = require("./app/middleware/notFound");
const router_1 = require("./app/router");
const subscriptionAutoExpired_1 = require("./app/helper/subscriptionAutoExpired");
const http_1 = __importDefault(require("http"));
const socket_io_1 = require("socket.io");
const conversation_controller_1 = require("./app/modules/conversation/conversation.controller");
const user_model_1 = __importDefault(require("./app/modules/user/user.model"));
const app = (0, express_1.default)();
const httpServer = http_1.default.createServer(app);
exports.io = new socket_io_1.Server(httpServer, {
    cors: {
        origin: ['https://dashboard.miloproductionslinkdatingapp.com', 'http://localhost:5173'],
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
        credentials: true,
    }
});
app.use((0, cors_1.default)({
    origin: ['https://dashboard.miloproductionslinkdatingapp.com', 'http://localhost:5173'],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    credentials: true,
}));
app.use(express_1.default.json());
app.use('/api/v1', router_1.router);
function main() {
    return __awaiter(this, void 0, void 0, function* () {
        yield mongoose_1.default.connect(config_1.envData.databaseUrl);
        (0, subscriptionAutoExpired_1.SubscriptionWillBeExpired)();
        exports.io.on('connection', (socket) => __awaiter(this, void 0, void 0, function* () {
            try {
                const userId = socket.handshake.query.userId;
                console.log("A user connected with userId:", userId, "socketId:", socket.id);
                if (userId) {
                    socket.join(userId);
                    console.log(`User ${userId} joined their personal room: ${userId}`);
                    yield user_model_1.default.findByIdAndUpdate(userId, { isActive: true }, { runValidators: true, context: "query" });
                }
                (0, conversation_controller_1.conversationController)(exports.io, socket);
                socket.on('disconnect', () => __awaiter(this, void 0, void 0, function* () {
                    try {
                        if (userId) {
                            yield user_model_1.default.findByIdAndUpdate(userId, { isActive: false }, { runValidators: true, context: "query" });
                        }
                        console.log("A user disconnected:", userId);
                    }
                    catch (err) {
                        console.error("Error on disconnect update:", err);
                    }
                }));
            }
            catch (err) {
                console.log(err);
            }
        }));
        httpServer.listen(config_1.envData.port, () => {
            console.log(`server in running on ${config_1.envData.port}`);
        });
    });
}
app.use(globalError_1.globalErrorHandler);
app.use(notFound_1.notFound);
main();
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
