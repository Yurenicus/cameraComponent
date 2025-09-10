import { useState } from 'react';
import { Camera, CameraProps } from '../camera/Camera.tsx';
import classes from './OpenCameraButton.module.css';

type OpenCameraButtonProps = {
    onSuccess: (photo: File, video: File | null, gif: File | null) => void;
    onCameraVisible?: () => void;
    onCameraHide?: () => void;
    label?: string;
    dataUiTest?: string;
} & Pick<CameraProps, 'canLoadFromFiles' | 'withGif' | 'withVideo'>;
export const OpenCameraButton = ({
    label = 'Сфотографировать',
    onSuccess,
    onCameraVisible,
    onCameraHide,
    dataUiTest,
    ...props
}: OpenCameraButtonProps) => {
    const [isCameraVisible, setIsCameraVisible] = useState(false);
    const onShowCameraClickHandler = () => {
        setIsCameraVisible(true);
        if (onCameraVisible) onCameraVisible();
    };
    const onCloseCameraHandler = () => {
        setIsCameraVisible(false);
        if (onCameraHide) onCameraHide();
    };
    return (
        <>
            <button
                type={'button'}
                className={classes.openCameraButton}
                onClick={onShowCameraClickHandler}
                data-ui-test={dataUiTest}>
                {label}
            </button>
            {isCameraVisible && (
                <Camera
                    onSaveClick={(photo, video, gif) => {
                        onCloseCameraHandler();
                        onSuccess(photo, video, gif);
                    }}
                    onCloseClick={onCloseCameraHandler}
                    {...props}
                />
            )}
        </>
    );
};
