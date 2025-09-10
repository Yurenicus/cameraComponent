import classes from './cameraControls.module.css';
import { CameraControlsProps } from './types.ts';
import classnames from 'classnames';
import { RefreshSvg } from '../../../../shared/ui/icons/RefreshSvg.tsx';

export const RotateCameraButton = ({ onClick, isDisabled }: CameraControlsProps) => {
    return (
        <button
            className={classnames(classes.cameraButton, {
                [classes.cameraButton_diabled]: isDisabled,
            })}
            disabled={isDisabled}
            onClick={onClick}>
            <RefreshSvg isReversed={true} />
            <span className={classes.cameraButton__label}>Сменить камеру</span>
        </button>
    );
};
