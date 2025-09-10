import classes from './cameraControls.module.css';
import { CameraControlsProps } from './types.ts';
import classnames from 'classnames';
import { ChangeEvent, useRef } from 'react';
import { DownloadSvg } from '../../../../shared/ui/icons/DownloadSvg.tsx';

interface LoadFromFilesCameraButtonProps extends Omit<CameraControlsProps, 'onClick'> {
    onSelectFile: (file: File) => void;
}
export const LoadFromFilesCameraButton = ({
    onSelectFile,
    isDisabled,
}: LoadFromFilesCameraButtonProps) => {
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const onSelectFileClickHandler = (event: ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;
        if (files) {
            const file = files[0];
            onSelectFile(file);
        }
    };
    const onClickHandler = () => {
        if (fileInputRef.current) {
            fileInputRef.current?.click();
        }
    };
    return (
        <>
            <input
                ref={fileInputRef}
                type="file"
                accept={'image/*'}
                onChange={onSelectFileClickHandler}
                multiple={false}
                style={{ display: 'none' }}
            />
            <button
                className={classnames(classes.cameraButton, {
                    [classes.cameraButton_diabled]: isDisabled,
                })}
                type={'button'}
                disabled={isDisabled}
                onClick={onClickHandler}>
                <DownloadSvg width={42} height={42} color={'white'} />
                <span className={classes.cameraButton__label}>Загрузить фото</span>
            </button>
        </>
    );
};
