import { getToken } from "firebase/messaging";
import { messaging } from "./firebase";

export const requestNotificationPermission = async () => {
  try {
    const permission = await Notification.requestPermission();

    if (permission === "granted") {
      const token = await getToken(messaging, {
        vapidKey: "BAJgQH4W0v4NnmS-urXBjROcFjiOBRGJVlRFc-IB_AHvgShWr5J3Uk1Ih1VM5QhXIv_RKxd-jpFXX3h7dV8aRr4",
      });

      console.log("FCM Token:", token);

      return token;
    }
  } catch (error) {
    console.error("FCM Error:", error);
  }
};