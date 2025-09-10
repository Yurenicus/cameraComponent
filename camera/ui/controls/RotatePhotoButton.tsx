import classes from './cameraControls.module.css';
import { CameraControlsProps } from './types.ts';
import classnames from 'classnames';
import { RefreshSvg } from '../../../../shared/ui/icons/RefreshSvg.tsx';
export const RotatePhotoButton = ({ onClick, isDisabled }: CameraControlsProps) => {
    return (
        <button
            className={classnames(classes.cameraButton, {
                [classes.cameraButton_diabled]: isDisabled,
            })}
            type={'button'}
            disabled={isDisabled}
            onClick={onClick}>
            <RefreshSvg isReversed={true} />
            <span className={classes.cameraButton__label}>Повернуть</span>
        </button>
    );
};
