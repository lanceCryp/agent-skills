import type {ReactNode} from 'react';
import clsx from 'clsx';
import Heading from '@theme/Heading';
import styles from './styles.module.css';

type FeatureItem = {
  title: string;
  description: ReactNode;
  icon: string;
};

const FeatureList: FeatureItem[] = [
  {
    title: 'Extensible Skills',
    description: (
      <>
        Build custom skills for your AI agents. Each skill is a self-contained module
        that can be easily shared and reused across projects.
      </>
    ),
    icon: '🧩',
  },
  {
    title: 'Type-Safe',
    description: (
      <>
        Built with TypeScript for type safety and better developer experience.
        Get autocomplete and type checking as you build your skills.
      </>
    ),
    icon: '🛡️',
  },
  {
    title: 'Easy to Deploy',
    description: (
      <>
        Deploy your skills to Cloudflare Workers, Vercel, or any platform
        with just a few commands. Get your agents running in minutes.
      </>
    ),
    icon: '🚀',
  },
];

function Feature({title, icon, description}: FeatureItem) {
  return (
    <div className={clsx('col col--4')}>
      <div className="text--center padding-horiz--md">
        <div className={styles.featureIcon}>{icon}</div>
        <Heading as="h3">{title}</Heading>
        <p>{description}</p>
      </div>
    </div>
  );
}

export default function HomepageFeatures(): ReactNode {
  return (
    <section className={styles.features}>
      <div className="container">
        <div className="row">
          {FeatureList.map((props, idx) => (
            <Feature key={idx} {...props} />
          ))}
        </div>
      </div>
    </section>
  );
}
