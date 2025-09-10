export const getMediaDevicesArray = async (): Promise<MediaDeviceInfo[]> => {
    return new Promise((resolve) => {
        navigator.mediaDevices.getUserMedia({ video: true, audio: false }).then(function () {
            const mediaDevices = navigator.mediaDevices;
            resolve(mediaDevices.enumerateDevices());
        });
    });
};
