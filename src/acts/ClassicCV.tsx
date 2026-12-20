import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { profile } from '../content/profile'
import { usePick } from '../i18n'
import { T } from '../i18n/strings'
import { LangSwitch } from '../components/LangSwitch'
import styles from './ClassicCV.module.css'

/** El CV de siempre: rápido, accesible, imprimible y sin efectos. La salida
 *  para quien no venga del mundo del desarrollo. */
export function ClassicCV({ onEditor }: { onEditor: () => void }) {
  const tr = usePick()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  return (
    <motion.main
      className={styles.root}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
    >
      <header className={styles.header}>
        <div>
          <h1>{profile.name}</h1>
          <p className={styles.role}>
            {profile.role} | {profile.stack}
          </p>
          {profile.available && <p className={styles.available}>{tr(T.cv.available)}</p>}
        </div>
        <div className={styles.actions}>
          <LangSwitch />
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
          <a href={profile.linkedin} target="_blank" rel="noreferrer">
            LinkedIn
          </a>
          <a href={profile.github} target="_blank" rel="noreferrer">
            GitHub
          </a>
          <a href={profile.cvUrl} target="_blank" rel="noreferrer">
            {tr(T.cv.downloadCv)}
          </a>
        </div>
      </header>

      <section>
        <h2>{tr(T.cv.about)}</h2>
        <p>{tr(profile.about)}</p>
      </section>

      <section>
        <h2>{tr(T.cv.experience)}</h2>
        {profile.experience.map((job) => (
          <article key={job.company} className={styles.job}>
            <h3>{tr(job.role)}</h3>
            <p className={styles.meta}>
              {job.company} · {tr(job.place)} · {tr(job.period)}
            </p>
            <p>{tr(job.summary)}</p>
          </article>
        ))}
      </section>

      <section>
        <h2>{tr(T.cv.projects)}</h2>
        {profile.projects.map((project) => (
          <article key={project.name} className={styles.job}>
            <h3>
              {project.url ? (
                <a href={project.url} target="_blank" rel="noreferrer">
                  {project.name} ↗
                </a>
              ) : (
                project.name
              )}
            </h3>
            <p>{tr(project.summary)}</p>
            <p className={styles.meta}>{project.tags.join(' · ')}</p>
          </article>
        ))}
      </section>

      <section>
        <h2>{tr(T.cv.technologies)}</h2>
        <ul className={styles.tags}>
          {profile.skills.map((skill) => (
            <li key={skill}>{skill}</li>
          ))}
        </ul>
        <p className={styles.meta}>
          {tr(T.cv.also)}
          {tr(profile.extraSkills)}
        </p>
      </section>

      <section>
        <h2>{tr(T.cv.education)}</h2>
        {profile.education.map((item) => (
          <p key={item.school}>
            <strong>{tr(item.title)}</strong> — {item.school}
          </p>
        ))}
      </section>

      <footer className={styles.footer}>
        <button type="button" onClick={onEditor}>
          {tr(T.cv.backToEditor)}
        </button>
      </footer>
    </motion.main>
  )
}
