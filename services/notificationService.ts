export const requestNotificationPermission = async () => {
    if (!("Notification" in window)) {
        console.log("This browser does not support desktop notification");
        return;
    }
    const permission = await Notification.requestPermission();
    return permission;
};

export const sendNotification = (title: string, body: string) => {
    if (!("Notification" in window)) return;
    
    if (Notification.permission === "granted") {
        new Notification(title, { 
            body,
            icon: 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png' // Generic owl/study icon
        });
    }
};