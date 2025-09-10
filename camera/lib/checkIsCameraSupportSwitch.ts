import { getMediaDevicesArray } from './getMediaDevices.ts';

export const checkIsCameraSupportSwitch = async (): Promise<boolean> => {
    try {
        const devices = await getMediaDevicesArray();
        return Promise.resolve(devices.filter((item) => item.kind === 'videoinput').length > 1);
    } catch (e) {
        console.error('error', e);
        return Promise.resolve(false);
    }
};
