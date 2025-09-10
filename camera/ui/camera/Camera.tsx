import React, { useEffect, useRef, useState } from 'react';
import Webcam from 'react-webcam';
import { Portal } from '../../../../shared/ui/portal/Portal.tsx';
import classes from './camera.module.css';
import { Aim } from '../aim/Aim.tsx';
import { CloseButton } from '../../../../shared/ui/button/CloseButton.tsx';
import { LoadFromFilesCameraButton } from '../controls/LoadFromFilesCameraButton.tsx';
import { CameraShotButton } from '../controls/CameraShotButton.tsx';
import { RotateCameraButton } from '../controls/RotateCameraButton.tsx';
import { CameraFacingMode, checkIsCameraSupportSwitch } from '../../lib';
import { rotateImage } from '../../lib/rotateImage.ts';
import { ReShootCameraButton } from '../controls/ReShotCameraButton.tsx';
import { DonePhotoButton } from '../controls/DonePhotoButton.tsx';
import { RotatePhotoButton } from '../controls/RotatePhotoButton.tsx';
import { base64ToFile } from '../../../../shared/utils/files/base64ToFile.ts';
import { blobToFile } from '../../../../shared/utils/files/blobToFile.ts';

// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import * as gifshot from 'gifshot';
import { base64ToURL } from '../../../../shared/utils/files/base64ToURL.ts';
import { Loader } from '../../../../shared/ui/loader/Loader.tsx';
import { Button } from '../../../../shared/ui/button/Button.tsx';
import { Spinner } from '../../../../shared/ui/spinner/Spinner.tsx';

export type CameraProps = {
    onCloseClick: () => void;
    onSaveClick: (photo: File, video: File | null, gif: File | null) => void;
    canLoadFromFiles?: boolean;
    withVideo: boolean;
    withGif: boolean;
};

const config = {
    recordVideo: {
        videoDuration: 5000,
    },
    createGif: {
        countOfGif: 30,
        gifPhotoInterval: 100,
        gifWidth: 500,
        gifHeight: 600,
        numWorkers: 5,
        frameDuration: 0.01,
        sampleInterval: 5,
    },
};
export const Camera = ({
    onSaveClick,
    onCloseClick,
    withVideo,
    withGif,
    canLoadFromFiles,
}: CameraProps) => {
    const [isCameraReady, setIsCameraReady] = useState(false);
    const [isCameraWorking, setIsCameraWorking] = useState(false);
    const [isCameraError, setIsCameraError] = useState(false);
    const [cameraFacingMode, setCameraFacingMode] = useState<CameraFacingMode>('user');
    const [canSwitchCamera, setCanSwitchCamera] = useState(false);
    const cameraRef = useRef<Webcam | null>(null);
    const [preview, setPreview] = useState('');
    const photoFile = useRef<File | null>(null);
    const videoFile = useRef<File | null>(null);
    const gifFile = useRef<File | null>(null);

    useEffect(() => {
        checkIsCameraSupportSwitch().then((res) => {
            setCanSwitchCamera(res);
        });
    }, []);

    const recordVideo = (): Promise<boolean> => {
        return new Promise((resolve, reject) => {
            if (!cameraRef.current || !cameraRef.current?.stream) return reject(false);

            const saveChunks = ({ data }: { data: Blob }) => {
                videoFile.current = blobToFile({ blob: data, mimeType: 'video/mp4' });
                mediaRecorder.removeEventListener('dataavailable', saveChunks);
                return resolve(true);
            };

            const mediaRecorder = new MediaRecorder(cameraRef.current.stream, {});
            mediaRecorder.start();

            setTimeout(() => {
                mediaRecorder.stop();
            }, config.recordVideo.videoDuration);

            mediaRecorder.addEventListener('dataavailable', saveChunks);
        });
    };

    const createGif = (): Promise<boolean> => {
        return new Promise((resolve, reject) => {
            if (!cameraRef.current) return reject(false);

            const createPhotos = (): Promise<string[]> => {
                return new Promise((resolve) => {
                    const photos: string[] = [];
                    const interval = setInterval(() => {
                        const shot = cameraRef.current?.getScreenshot();
                        if (shot) photos.push(shot);
                        if (photos.length >= config.createGif.countOfGif) {
                            clearInterval(interval);
                            resolve(photos);
                        }
                    }, config.createGif.gifPhotoInterval);
                });
            };

            createPhotos().then((photos) => {
                const imageUrls = photos.map(async (item) => await base64ToURL(item));
                Promise.all(imageUrls).then((urls) => {
                    gifshot.createGIF(
                        {
                            images: urls,
                            gifWidth: config?.createGif?.gifWidth,
                            gifHeight: config?.createGif?.gifHeight,
                            numWorkers: config?.createGif?.numWorkers,
                            frameDuration: config?.createGif?.frameDuration,
                            sampleInterval: config?.createGif?.sampleInterval,
                            progressCallback: () => {},
                        },
                        (obj: {
                            error: boolean;
                            errorCode: string;
                            errorMsg: string;
                            image: string;
                        }) => {
                            if (!obj.error) {
                                base64ToFile(obj.image).then((res) => {
                                    gifFile.current = res;
                                    resolve(true);
                                });
                            } else {
                                reject(false);
                            }
                        }
                    );
                });
            });
        });
    };

    const switchCameraHandler = () => {
        setIsCameraReady(false);
        setCameraFacingMode((prev) => (prev === 'user' ? 'environment' : 'user'));
    };

    const loadFileFromFiles = (file: File) => {
        const fileUrl = URL.createObjectURL(file);
        photoFile.current = file;
        setPreview(fileUrl);
    };

    const takePhotoClickHandler = () => {
        if (!cameraRef.current) return;
        setIsCameraWorking(true);

        const photo = cameraRef.current?.getScreenshot();
        if (photo) {
            base64ToFile(photo).then((file) => {
                setPreview(URL.createObjectURL(file));
                photoFile.current = file;
            });
        }
        const promises: Promise<boolean>[] = [];
        if (withVideo) promises.push(recordVideo());
        if (withGif) promises.push(createGif());

        Promise.all(promises).finally(() => setIsCameraWorking(false));
    };

    const onSaveClickHandler = () => {
        if (!photoFile.current) return;
        onSaveClick(photoFile.current, videoFile.current, gifFile.current);
    };

    const rotatePreviewPhoto = () => {
        if (!preview) return;
        rotateImage(preview, 90).then(async (res) => {
            setPreview(res);
            let fileName = '';
            if (photoFile.current) {
                const fileNameArray = photoFile.current.name.split('.');
                fileNameArray.length = fileNameArray.length - 1;
                fileName = fileNameArray.join('');
            }
            photoFile.current = await base64ToFile(res, fileName);
        });
    };

    const onResetClickHandler = () => {
        setPreview('');
        photoFile.current = null;
        videoFile.current = null;
        gifFile.current = null;
    };

    return (
        <Portal wrapperId={'camera'}>
            <div
                className={classes.camera}
                style={{
                    backgroundColor: 'white',
                }}>
                {!isCameraReady && (
                    <div
                        style={{
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            height: '100%',
                        }}>
                        <Loader />
                    </div>
                )}
                {isCameraError ? (
                    <>
                        <div
                            style={{
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                height: '100%',
                                flexDirection: 'column',
                                gap: '16px',
                                width: 'max-content',
                                margin: '0 auto',
                            }}>
                            <p>Ваш браузер не поддерживает доступ к камере</p>
                            <p>или использование камеры заблокировано</p>
                            <p>
                                Мы рекомендуем установить{' '}
                                <a href="https://www.google.com/chrome/" target={'_blank'}>
                                    Google Chrome
                                </a>
                            </p>
                            <Button
                                buttonType={'primary'}
                                id={'cameraBackButton'}
                                name={'cameraBackButton'}
                                type={'button'}
                                onClick={onCloseClick}
                                isWide={true}>
                                Назад
                            </Button>
                        </div>
                        <CloseButton
                            onClick={onCloseClick}
                            className={classes.camera__closeButton}
                            iconClassName={classes.camera__closeButton_icon}
                        />
                    </>
                ) : (
                    <div
                        style={{
                            visibility: !isCameraReady ? 'hidden' : 'visible',
                            width: '100%',
                            height: '100%',
                        }}>
                        <div
                            className={classes.camera__controls}
                            style={{ mixBlendMode: isCameraWorking ? 'normal' : 'difference' }}>
                            {!isCameraWorking ? (
                                <CloseButton
                                    onClick={onCloseClick}
                                    className={classes.camera__closeButton}
                                    iconClassName={classes.camera__closeButton_icon}
                                />
                            ) : null}
                            {!preview && !isCameraWorking && <Aim />}
                            <div className={classes.camera__actionButtons}>
                                {!preview && !isCameraWorking && (
                                    <>
                                        {canLoadFromFiles ? (
                                            <LoadFromFilesCameraButton
                                                onSelectFile={loadFileFromFiles}
                                            />
                                        ) : (
                                            <div />
                                        )}
                                        <CameraShotButton onClick={takePhotoClickHandler} />
                                        <RotateCameraButton
                                            onClick={switchCameraHandler}
                                            isDisabled={!canSwitchCamera}
                                        />
                                    </>
                                )}
                                {preview && !isCameraWorking && (
                                    <>
                                        <ReShootCameraButton onClick={onResetClickHandler} />
                                        <DonePhotoButton onClick={onSaveClickHandler} />
                                        <RotatePhotoButton onClick={rotatePreviewPhoto} />
                                    </>
                                )}
                                {isCameraWorking && (
                                    <div className={classes.camera__loader}>
                                        <Spinner height={58} width={58} />
                                    </div>
                                )}
                            </div>
                        </div>
                        {preview && !isCameraWorking ? (
                            <div className={classes.camera__preview}>
                                <img
                                    className={classes.camera__preview_image}
                                    src={preview}
                                    alt=""
                                />
                            </div>
                        ) : null}
                        <Webcam
                            hidden={!isCameraReady}
                            onUserMedia={() => {
                                if (!isCameraReady) setIsCameraReady(true);
                            }}
                            ref={(ref) => {
                                cameraRef.current = ref;
                            }}
                            onUserMediaError={(error) => {
                                console.error('camera error', error);
                                setIsCameraError(true);
                                setIsCameraReady(true);
                            }}
                            mirrored={cameraFacingMode === 'user'}
                            minScreenshotWidth={320}
                            minScreenshotHeight={480}
                            screenshotQuality={1}
                            screenshotFormat={'image/jpeg'}
                            style={{
                                backgroundColor: isCameraWorking ? 'white' : 'transparent',
                                filter: isCameraWorking ? 'blur(48px)' : '',
                                borderRadius: '24px',
                                objectFit: 'cover',
                                width: '100%',
                                height: '100%',
                            }}
                            videoConstraints={{
                                facingMode: cameraFacingMode,
                            }}
                            disablePictureInPicture={true}
                        />
                    </div>
                )}
            </div>
        </Portal>
    );
};
