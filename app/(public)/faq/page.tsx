import { Metadata } from 'next';
import styles from './page.module.scss';

export const metadata: Metadata = {
  title: 'Parthenon | FAQ',
  description:
    'Find quick answers to common questions about accounts, features, and troubleshooting.',
};

const FAQ = () => {
  return (
    <div className={styles.faq}>
      <h1>FREQUENTLY ASKED QUESTIONS</h1>
      <div className={styles.questions}>
        <h2>How can I link my Discord and Twitch accounts?</h2>
        <ol>
          <li>Log in on this website with either Discord or Twitch</li>
          <li>
            On your Dashboard, click the "Connect Twitch" or "Connect Discord"
            button
          </li>
          <li>Authorize the other account and you will be linked</li>
        </ol>
        <p>
          Once linked, your coins from both accounts are combined and you can
          log in with either one.
        </p>
        <h2>What if I linked the wrong account?</h2>
        <p>
          Log in with Discord, go to your Dashboard and click the "Unlink Twitch
          Account" button. All of your coins will stay in your Discord account
          and your Twitch account will not be associated anymore.
        </p>
        <h2>Can I add Little Owl to my server?</h2>
        <p>
          Sorry, no. The bot is meant to be used privately within the AthenaUS
          community.
        </p>
        <h2>Where can I send feedback or suggestions?</h2>
        <p>
          There is a dedicated channel in our Discord server named #feedback
          where you can make suggestions or discuss your concerns. You can also
          send an email to{' '}
          <a href="mailto:athena@parthenon.app">athena@parthenon.app</a>.
        </p>
      </div>
    </div>
  );
};

export default FAQ;
