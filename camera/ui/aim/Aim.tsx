import classes from './aim.module.css';

export const Aim = () => {
    return (
        <svg
            id="mask_webcam"
            viewBox="0 0 368 368"
            preserveAspectRatio="xMidYMid meet"
            className={classes.aim}>
            <path
                d="M364 43.2727V4H324.727"
                stroke="white"
                strokeWidth="8"
                strokeLinecap="round"
                fill="none"></path>
            <path
                d="M364 324.727V364H324.727"
                stroke="white"
                strokeWidth="8"
                strokeLinecap="round"
                fill="none"></path>
            <path
                d="M4 324.727V364H43.2727"
                stroke="white"
                strokeWidth="8"
                strokeLinecap="round"
                fill="none"></path>
            <path
                d="M4 43.2727V4H43.2727"
                stroke="white"
                strokeWidth="8"
                strokeLinecap="round"
                fill="none"></path>
        </svg>
    );
};
