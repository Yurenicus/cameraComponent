import classes from './cameraControls.module.css';
import classnames from 'classnames';
import { CameraControlsProps } from './types.ts';
import { CameraShotSvg } from '../../../../shared/ui/icons/CameraShotSvg.tsx';
export const CameraShotButton = ({ onClick, isDisabled }: CameraControlsProps) => {
    return (
        <button
            type={'button'}
            disabled={isDisabled}
            className={classnames(classes.cameraButton, {
                [classes.cameraButton_diabled]: isDisabled,
            })}
            onClick={onClick}>
            <CameraShotSvg />
            <span className={classes.cameraButton__label}>Фото</span>
        </button>
    );
};
