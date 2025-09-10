import classes from './cameraControls.module.css';
import { CameraControlsProps } from './types.ts';
import classnames from 'classnames';
import { DoneSvg } from '../../../../shared/ui/icons/DoneSvg.tsx';

export const DonePhotoButton = ({ onClick, isDisabled }: CameraControlsProps) => {
    return (
        <button
            className={classnames(classes.cameraButton, {
                [classes.cameraButton_diabled]: isDisabled,
            })}
            type={'button'}
            disabled={isDisabled}
            onClick={onClick}>
            <DoneSvg />
            <span className={classes.cameraButton__label}>ОК</span>
        </button>
    );
};
