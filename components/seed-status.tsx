import type { useSeedUpload } from "./use-seed-upload";
import styles from "./seed-tool.module.css";

export function SeedStatus({
  id,
  job,
  flow,
  sample,
  hint,
}: {
  id: string;
  job: ReturnType<typeof useSeedUpload>["job"];
  flow: boolean;
  sample: string;
  hint: string;
}) {
  const unavailable = !flow && job.unavailable;
  const message = flow
    ? job.previewBlocked
      ? job.status
      : sample
    : job.status || job.phase || hint;
  return (
    <p id={id} className={styles.status} role="status">
      {unavailable ? (
        <>
          {job.unavailable}{" "}
          <button type="button" className="underline" onClick={job.checkAgain}>
            Check again
          </button>
        </>
      ) : (
        message
      )}
    </p>
  );
}
