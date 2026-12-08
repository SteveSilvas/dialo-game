import React from 'react';
import './index.css';
import { Link } from "react-router-dom";
import clickSong from '../../assets/click-151673.mp3';
import { playSound } from '../../utils/sounds';

/**
 * `game` é a resposta da criança dentro da atividade; `control` é navegação
 * (voltar, reiniciar, ouvir); `primary` é a ação de destaque da tela.
 * O default é `control`: um botão novo não deve competir com o conteúdo.
 */
export type ButtonVariant = 'game' | 'control' | 'primary';

interface ButtonProps {
    text?: string;
    onClick?: () => void;
    className?: string;
    href?: string;
    leftIcon?: React.JSX.Element;
    rightIcon?: React.JSX.Element;
    ariaLabel?: string;
    ariaPressed?: boolean;
    variant?: ButtonVariant;
    /** Estado entregue à rota pelo `Link` (ex.: o resultado da atividade). */
    state?: unknown;
}

const CustomButton: React.FC<ButtonProps> = ({
    text,
    onClick,
    className,
    href,
    leftIcon,
    rightIcon,
    ariaLabel,
    ariaPressed,
    variant = 'control',
    state
}) => {

    const handleClick = () => {
        onClick?.();
        playSound(clickSong);
    }

    const hasAccessibleName = Boolean(text || ariaLabel);

    const decorate = (icon?: React.JSX.Element) =>
        icon && hasAccessibleName
            ? React.cloneElement(icon, { 'aria-hidden': 'true' })
            : icon;

    const left = decorate(leftIcon);
    const right = decorate(rightIcon);

    const classes = [
        'btn',
        `btn-${variant}`,
        !text && 'btn--icon',
        className,
    ].filter(Boolean).join(' ');

    const renderLink = () => (
        <Link
            className={classes}
            onClick={handleClick}
            aria-label={ariaLabel}
            state={state}
            to={href ?? "/"}
        >
            {left}
            {text && <span className="btn__label">{text}</span>}
            {right}
        </Link>
    );

    const renderButton = () => (
        <button
            type="button"
            className={classes}
            onClick={handleClick}
            aria-label={ariaLabel}
            aria-pressed={ariaPressed}>
            {left}
            {text && <span className="btn__label">{text}</span>}
            {right}
        </button>
    );

    return href ? renderLink() : renderButton();
};
export default CustomButton;
