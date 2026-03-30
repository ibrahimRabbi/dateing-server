import { firebaseAdmin } from "../config/firebase";



export const sendNotification = async (
    fcmToken: string,
    title: string,
    body: string,
    data: Record<string, any> = {}
) => {

    const stringifiedData = Object.fromEntries(
        Object.entries(data).map(([key, value]) => [
            key,
            value?.toString() ?? ''
        ])
    );

    const message = {
        notification: { title, body },
        data: stringifiedData,
        token: fcmToken
    };

    return firebaseAdmin.messaging().send(message);
};