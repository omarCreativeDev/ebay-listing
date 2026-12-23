import { useEffect, useRef, useState } from 'react';
import styles from './App.module.scss';
import classNames from 'classnames';
import { Content } from 'components/Content/Content';
import { CopyStyleAndHtmlBtn } from 'components/CopyStyleAndHtmlBtn/CopyStyleAndHtmlBtn';
import { AccountSelector } from 'components/AccountSelector/AccountSelector';
import { TitleInput } from 'components/TitleInput/TitleInput';
import { generateAiDescription } from 'services/aiService';
import { Logo } from 'components/Logo/Logo';
import { useAccount } from 'context/AccountContext/AccountContext';
import { THEME_BODY_BACKGROUND } from 'styles/themeColors';
import { getAccountLabel } from 'components/AccountSelector/utils';
import { ErrorMessage } from 'components/ErrorMessage/ErrorMessage';

function App() {
  const { generator, ebayListing, heading, h1, wrapper, spacer, content, card, fallBackMsg } =
    styles;
  const markupRef = useRef<HTMLDivElement>(null);
  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const { ebayId } = useAccount();

  useEffect(() => {
    document.body.style.backgroundColor = THEME_BODY_BACKGROUND[ebayId];
    document.title = getAccountLabel(ebayId);
  }, [ebayId]);

  // Once the title is emptied (x button or deleting the text), the old
  // description belongs to nothing, so drop it rather than showing it again
  // under whatever is typed next.
  const handleTitleChange = (value: string) => {
    setTitle(value);

    if (!value.trim()) {
      setDescription('');
      setError('');
    }
  };

  const handleGenerateAiDescription = async () => {
    setAiLoading(true);
    setError('');

    try {
      setDescription(await generateAiDescription(title));
    } catch (err) {
      console.error('Failed to generate description:', err);
      // Don't leave an older description on screen under a title it wasn't
      // written for: the user might copy it into a listing.
      setDescription('');
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <>
      <div className={generator}>
        <AccountSelector />

        <TitleInput
          title={title}
          setTitle={handleTitleChange}
          onGenerateAiDescription={handleGenerateAiDescription}
          aiLoading={aiLoading}
          copyButton={<CopyStyleAndHtmlBtn targetRef={markupRef} />}
        />
      </div>

      {!title.trim().length && (
        <h1 className={classNames(fallBackMsg, styles[ebayId])}>
          Please enter a title to generate description...
        </h1>
      )}

      {aiLoading && <h1 className={classNames(fallBackMsg, styles[ebayId])}>Loading...</h1>}

      {!aiLoading && title.trim().length && error ? (
        <ErrorMessage message={error} onRetry={handleGenerateAiDescription} />
      ) : null}

      {!aiLoading && title.trim().length && description?.length ? (
        <div className={ebayListing} ref={markupRef}>
          <Logo />
          <h1 className={classNames(h1, heading)}>{title}</h1>

          <div className={wrapper}>
            <div className={card}>
              <h2 className={heading}>Description</h2>
              <div className={content}>
                {description ? (
                  <Content description={description} />
                ) : (
                  <p>Click the generate button above to create description text...</p>
                )}
              </div>
            </div>

            <div>
              <div className={classNames(card, spacer)}>
                <h3 className={heading}>Packaging</h3>
                <div className={content}>
                  <ul>
                    <li>
                      Boxes/tins or slabs are bubble wrapped and then packed securely for extra
                      peace of mind.
                    </li>
                    <li>
                      Cards will be sent in a penny sleeve plus a card saver and then dispatched
                      with a hard card board backed envelope.
                    </li>
                  </ul>
                </div>
              </div>

              <div className={card}>
                <h3 className={heading}>Shipping</h3>
                <div className={content}>
                  <ul>
                    <li>
                      Combined postage available for multiple purchases. Please get in contact for
                      more info.
                    </li>
                    <li>International shipping and collection not available.</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

export default App;
