import { Metadata } from 'next';

import { SOCIAL_URLS } from '@/constants/navigation';

import styles from './page.module.scss';

export const metadata: Metadata = {
  title: 'Parthenon | Terms of Service',
  description:
    'A detailed overview of our terms and conditions, including user responsibilities and legal disclaimers.',
};

const Terms = () => {
  return (
    <div className={styles.terms}>
      <div className={styles.headline}>
        <h1>TERMS OF SERVICE</h1>
        <p>Effective Date: December 1, 2026</p>
      </div>
      <ul className={styles.sections}>
        <li>
          <h2>ACCEPTANCE OF TERMS</h2>
          <p>
            The Parthenon website (&quot;Site&quot;) and the Little Owl Discord
            and Twitch bot (&quot;Bot&quot;) are operated by AthenaUS
            (&quot;we&quot;, &quot;us&quot;, or &quot;our&quot;). By using the
            Site and Bot, you agree to be bound by these Terms of Service
            (&quot;Terms&quot;). If you do not agree to these Terms, you may not
            use the Site or the Bot.
          </p>
        </li>
        <li>
          <h2>ELIGIBILITY</h2>
          <p>
            To use the Site and Bot, you must be at least 13 years old. By using
            the Site and Bot, you represent and warrant that you meet this age
            requirement.
          </p>
        </li>
        <li>
          <h2>USER LOGIN</h2>
          <p>
            To access certain features of the Site, you need to log in using{' '}
            <a href="https://clerk.com/" target="_blank">
              Clerk
            </a>{' '}
            via Discord or Twitch. You are responsible for maintaining the
            confidentiality of your login information and are fully responsible
            for all activities that occur under your account.
          </p>
        </li>

        <li>
          <h2>ACCOUNT LINKING</h2>
          <p>
            You may connect both a Discord and a Twitch account to the Site from
            your Dashboard. Once linked, you can log in with either account. If
            both accounts already exist separately in our system, linking them
            will add the Twitch-only account&apos;s virtual currency to your
            Discord account and permanently delete the Twitch-only account.
            Combining accounts is irreversible: if you later unlink your Twitch
            account, your balance stays with your Discord account.
          </p>
        </li>
        <li>
          <h2>THIRD-PARTY PLATFORMS</h2>
          <p>
            The Bot operates on Discord and Twitch, and the Site uses them for
            login. Your use of those platforms is also subject to their own
            terms of service and privacy policies, and we are not responsible
            for their practices.
          </p>
        </li>
        <li>
          <h2>VIRTUAL CURRENCY</h2>
          <p>
            Users can earn virtual currency (&quot;Currency&quot;) by engaging
            in activities such as sending messages, using commands in the
            Discord server or Twitch chat, playing mini-games on the Site or
            Bot, or other activities as designated. The Currency has no
            real-world value and cannot be exchanged for real money or goods.
            Currency cannot be purchased with real money. Games on the Site or
            Bot that use Currency, such as gamble commands and Blackjack, are
            for entertainment only and do not award real-world prizes. We may
            adjust, reset, or remove Currency at any time, for example to fix
            errors or rebalance the economy.
          </p>
        </li>
        <li>
          <h2>USER CONDUCT</h2>
          <p>You agree not to engage in any activity that:</p>
          <ul className={styles.list}>
            <li>
              <p>Violates any law or regulation.</p>
            </li>
            <li>
              <p>
                Infringes on the rights of others, including intellectual
                property rights.
              </p>
            </li>
            <li>
              <p>Is harmful, fraudulent, or deceptive.</p>
            </li>
            <li>
              <p>Interferes with the proper functioning of the Site or Bot.</p>
            </li>
          </ul>
        </li>
        <li>
          <h2>CONTENT</h2>
          <p>
            You are solely responsible for any content you create, upload, or
            share while using the Site and Bot. We do not endorse, support, or
            guarantee the completeness, truthfulness, accuracy, or reliability
            of any content.
          </p>
        </li>
        <li>
          <h2>TERMINATION</h2>
          <p>
            We reserve the right to terminate or suspend your access to the Site
            and Bot at our sole discretion, without notice, for conduct that we
            believe violates these Terms or is harmful to other users of the
            Site and Bot. Any virtual currency accumulated under a terminated or
            suspended account will be forfeited and is not recoverable.
          </p>
        </li>
        <li>
          <h2>CHANGES TO THE SERVICE</h2>
          <p>
            We may modify, suspend, or discontinue the Site or Bot, or any part
            of them, at any time without notice or liability to you.
          </p>
        </li>
        <li>
          <h2>TRADEMARKS &amp; AFFILIATION</h2>
          <p>
            Pokémon and all related names and images are trademarks of Nintendo,
            Game Freak, and The Pokémon Company. Discord and Twitch are
            trademarks of their respective owners. We are not affiliated with,
            sponsored by, or endorsed by any of them.
          </p>
        </li>
        <li>
          <h2>DISCLAIMER OF WARRANTIES</h2>
          <p>
            The Site and Bot are provided &quot;as is&quot; and &quot;as
            available&quot; without any warranties of any kind. We do not
            guarantee that the Site and Bot will be uninterrupted or error-free.
          </p>
        </li>
        <li>
          <h2>LIMITATION OF LIABILITY</h2>
          <p>
            To the fullest extent permitted by law, we shall not be liable for
            any indirect, incidental, special, consequential, or punitive
            damages, or any loss of profits or revenues, whether incurred
            directly or indirectly, or any loss of data, use, goodwill, or other
            intangible losses resulting from your use of the Site or Bot.
            Because the Site and Bot are provided free of charge, our total
            liability to you for any claim arising from your use of the Site or
            Bot will not exceed $50.
          </p>
        </li>
        <li>
          <h2>INDEMNIFICATION</h2>
          <p>
            You agree to indemnify and hold us harmless from any claims,
            damages, losses, or expenses, including reasonable legal fees,
            arising from your use of the Site or Bot or your violation of these
            Terms.
          </p>
        </li>
        <li>
          <h2>CHANGES TO TERMS</h2>
          <p>
            We may modify these Terms at any time. If we do, we will post the
            updated Terms on the Site and include the changes in our patch notes
            in the{' '}
            <a href={SOCIAL_URLS.Discord} target="_blank">
              AthenaUS Discord server
            </a>
            . Your continued use of the Site and Bot following the posting of
            changes constitutes your acceptance of such changes.
          </p>
        </li>
        <li>
          <h2>GOVERNING LAW AND JURISDICTION</h2>
          <p>
            These Terms are governed by and construed in accordance with the
            laws of the State of California, United States, without regard to
            its conflict of law principles. Any legal action or proceeding
            arising under these Terms will be brought exclusively in the courts
            located in California, United States, and you hereby irrevocably
            consent to the personal jurisdiction and venue therein.
          </p>
        </li>
        <li>
          <h2>SEVERABILITY</h2>
          <p>
            If any provision of these Terms is found to be unenforceable, the
            remaining provisions will remain in full effect.
          </p>
        </li>
        <li>
          <h2>CONTACT INFORMATION</h2>
          <p>
            If you have any questions about these Terms, please send a message
            to&nbsp;
            <a href="mailto:athena@parthenon.app">athena@parthenon.app</a>.
          </p>
        </li>
      </ul>
    </div>
  );
};

export default Terms;
