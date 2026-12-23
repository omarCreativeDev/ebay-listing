import { useAccount } from 'context/AccountContext/AccountContext';
import { Button } from '../Button/Button';
import { ErrorMessageProps } from './interfaces';
import styles from './ErrorMessage.module.scss';

export const ErrorMessage = ({ message, onRetry }: ErrorMessageProps) => {
  const { container, heading, text } = styles;
  const { ebayId } = useAccount();

  return (
    <div className={container} role="alert">
      <h2 className={heading}>Couldn't generate the description</h2>
      <p className={text}>{message}</p>
      <Button type="button" onClick={onRetry} variant={ebayId}>
        Try again
      </Button>
    </div>
  );
};
