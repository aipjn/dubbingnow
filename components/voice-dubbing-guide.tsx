import Link from "next/link";

const voiceDubbingComparison = [
  [
    "Turnaround",
    "Start a job without booking a session. Allow time for processing, review, and any retries.",
    "Allow time for casting, scheduling, recording, and any pickups. A returning actor can shorten that process.",
  ],
  [
    "Billing",
    "DubbingNow quotes credits before each job based on the recording length and voice mode.",
    "A quote may cover the session, project, or usage rights. Ask whether revisions are included.",
  ],
  [
    "Consistency across languages",
    "Reuse a voice setting or the same narrator reference across clips. Review each language for differences in tone and pacing.",
    "A director can use a shared brief across language casts. Each performer brings a distinct voice and local interpretation.",
  ],
  [
    "Emotion, irony, and comedy",
    "Straightforward narration is easier to review. Subtext, comic pauses, and emotional turns can lose their effect.",
    "An actor can take direction on subtext, try several readings, and time a reaction or punch line to the picture.",
  ],
  [
    "Brand names and terminology",
    "Listen for names and specialist terms in every language. An unfamiliar word can sound fluent and still be wrong.",
    "Give the actor an approved pronunciation guide or audio reference. The director can catch mistakes and request a new take.",
  ],
  [
    "Suitable projects",
    "Lessons, interviews, onboarding walkthroughs, and narrated product updates (up to four speakers) that need several language versions.",
    "Ads with a distinctive brand voice, scripted films, and scenes that depend on character or interaction.",
  ],
];

export function VoiceDubbingGuide() {
  return (
    <section
      className="article container language-editorial"
      aria-labelledby="voice-dubbing-definition"
    >
      <section>
        <h2 id="voice-dubbing-definition">What is voice dubbing?</h2>
        <p>
          Voice dubbing replaces the spoken narration in a recording with a
          translated voice track. Subtitles leave the original audio in place
          and ask the viewer to read along; a voice dub lets a viewer hear the
          story in their own language instead.
        </p>
        <p>
          DubbingNow supports up to four speakers taking turns. Upload the
          file, choose the target language, and the tool transcribes the
          narration, translates it, generates a new voice track, and aligns that
          track with the original timeline. You can use a preset voice, or clone
          the original narrator from reference speech inside the same upload.
        </p>
        <p>
          People arrive here looking for voice dubbing, voice dubbing online, or
          an AI voice dubber. Each speaker needs 10–30 seconds of clear speech
          for cloning. We use a preset voice for anyone without a clean passage.
        </p>
        <p>
          Before sharing a dub, listen through the result and check names,
          pronunciation, and pacing. The video keeps its original visuals; text
          on screen and lip movements are not translated. For cloning, include a
          clean reference passage and make sure you have permission to use the
          narrator’s voice.
        </p>
      </section>
      <section>
        <h2 id="voice-dubbing-comparison">
          Voice dubbing or a human voice actor?
        </h2>
        <p>
          Use AI voice dubbing when the value is in the information: a lesson, a
          walkthrough, a training video, a product clip that needs a second
          market. Hire a human when the delivery itself is the point — an ad, a
          character, a script where a joke or a nuance has no room for
          approximation.
        </p>
        <div
          className="overflow-x-auto"
          role="region"
          aria-labelledby="voice-dubbing-comparison"
          tabIndex={0}
        >
          <table
            className="language-guidance-table min-w-[32rem]"
            aria-labelledby="voice-dubbing-comparison"
          >
            <thead>
              <tr>
                <th scope="col">What to compare</th>
                <th scope="col">AI voice dubbing</th>
                <th scope="col">Human voice actor</th>
              </tr>
            </thead>
            <tbody>
              {voiceDubbingComparison.map(([criterion, ai, human]) => (
                <tr key={criterion}>
                  <th scope="row">{criterion}</th>
                  <td>{ai}</td>
                  <td>{human}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          For a series of tutorials or product updates, try AI dubbing on one
          clip and ask someone fluent in the target language to review it. If
          the instructions and pacing carry over, reuse that approach for the
          rest of the series. In an ad, an actor can try different readings of
          the same line until it sounds like the brand. In a scripted film, a
          directed performance can preserve the tension in a pause or make a
          joke land at the right moment.
        </p>
      </section>
      <section>
        <h2>Voice dubbing vs audio dubbing vs subtitles</h2>
        <p>
          Voice dubbing replaces the original speaker with a new voice that
          delivers the same message in another language. The translated wording
          can change to fit the rhythm of the scene while keeping the meaning of
          the original. It lets viewers listen to the instructions while keeping
          their eyes on what is happening on screen. If your source is a voice
          recording, see{" "}
          <Link className="underline" href="/audio-dubbing">
            audio dubbing
          </Link>{" "}
          for the audio-only workflow.
        </p>
        <p>
          Audio dubbing also changes the soundtrack and can refer more broadly
          to post-production work. An editor might replace a line recorded on
          set, add a door slam or footsteps, or record revised dialogue over the
          same picture. Those changes can happen in the original language or as
          part of a translated mix. To replace narration in a video with a
          translated voice, see{" "}
          <Link className="underline" href="/ai-video-dubbing">
            AI video dubbing
          </Link>
          .
        </p>
        <p>
          Subtitles add timed text while keeping the original soundtrack. They
          are usually the lowest-cost option of the three because there is no
          new voice track to record or mix. Viewers have to read and watch at
          the same time, which can be difficult when a demonstration moves
          quickly or the screen is already full of text. If you decide to offer
          translated narration, the guide on{" "}
          <Link className="underline" href="/how-to-dub-a-video">
            how to dub a video
          </Link>{" "}
          walks through the process.
        </p>
      </section>
      <section>
        <h2>Where voice dubbing pays off</h2>
        <div className="guide-grid">
          <section>
            <h3>Solo tutorials and courses</h3>
            <p>
              Adapt a 40-lesson English course for Spanish, Portuguese, or Hindi
              listeners without recording every lesson again. Before uploading
              each lesson, isolate one narrator, remove overlapping discussion,
              and leave pauses between instructions so translated speech has
              room to follow the demonstration.
            </p>
          </section>
          <section>
            <h3>Product walkthroughs and onboarding</h3>
            <p>
              SaaS tours and hardware installation guides connect spoken
              instructions to visible steps. Prepare each clip with clear
              narration, pauses around clicks or assembly steps, and readable
              product labels; review any text embedded in the picture
              separately, because dubbing changes the voice track.
            </p>
          </section>
          <section>
            <h3>Podcasts and audio lessons</h3>
            <p>
              Audio goes in and audio comes out, making solo podcasts and spoken
              lessons a straightforward workflow. Export a clean MP3 or WAV
              before uploading and reduce background music. Avoid overlapping
              voices in guest conversations. Check unfamiliar
              names when reviewing the translated audio.
            </p>
          </section>
          <section>
            <h3>Short videos for other markets</h3>
            <p>
              Give a product video another language version for a storefront or
              social campaign. Before uploading, trim it to one clear narrator,
              reduce competing music, and check prices, claims, and on-screen
              captions for the intended market; review each language version
              before publishing it.
            </p>
          </section>
        </div>
      </section>
      <section>
        <h2>How to review a voice dub before publishing</h2>
        <p>
          Start with a short passage that includes a product name, a number, and
          a complete instruction. Keep the original script or a simple list of
          important terms beside you as you listen. Compare what the translated
          speaker actually says with the source, rather than judging only
          whether the voice sounds fluent. Ask a listener who understands the
          target language to flag missing qualifications, changed measurements,
          or phrases that could reverse an instruction.
        </p>
        <p>
          Check timing against the action on screen. A sentence explaining a
          button should finish while that button is still visible, and a warning
          should be heard before the step it concerns. Listen at the normal
          playback speed for rushed endings, long gaps, and words cut off by a
          scene change. If the source leaves no breathing room, revise that
          recording with clearer pauses before trying another dub.
        </p>
        <p>
          Judge voice quality separately from translation accuracy. Compare a
          preset voice with a cloned result using the same passage, then choose
          the version your audience can follow comfortably. With cloning, check
          whether the reference contains clean speech from the intended
          narrator. Music, echo, or another person speaking over that passage
          can make it a poor reference. Have your reviewer assess pronunciation
          and regional vocabulary as well as the resemblance to the original
          speaker.
        </p>
        <p>
          For a course or product series, keep a review checklist for names,
          units, tone, and recurring instructions across every recording. Give
          each downloaded file a clear language and lesson label so an approved
          version is easy to identify. Play the final exported file all the way
          through before publishing, and review any captions, slides, prices,
          and interface labels separately. The new voice track does not update
          those visual details for you.
        </p>
      </section>
    </section>
  );
}

export const voiceDubbingWorkflowFaqs = [
  [
    "How long does it take to dub a 40-minute course?",
    <>
      After upload, the job joins the queue. The service transcribes and
      translates the narration, generates speech in the selected voice, and
      aligns the new audio to the original timeline for review. Turnaround
      varies with the recording, target language, voice mode, and queue.
      Signed-in uploads are capped at 5 minutes per recording. Check the upload
      tool for your duration and file-size limits, and see{" "}
      <Link className="underline" href="/pricing">
        Pricing
      </Link>{" "}
      for credit rates. Split a 40-minute course into shorter
      clips at natural topic breaks and test one representative clip first.
      Submit each clip separately for each language and leave time to review the
      translation and timing.
    </>,
  ],
  [
    "Can I put the dubbed audio back into my original video?",
    <>
      Yes. With an MP4 or MOV, your browser keeps the picture on your device and
      uploads the extracted audio. When the dub is ready, the browser combines
      the new track with your picture so you can preview and download the
      finished video, or download the audio separately. Keep the source file
      handy in case you need to select it again after refreshing. With an
      audio-only upload, download the dubbed track, line it up with your
      original video in an editor, and mute the original soundtrack. The
      built-in video export replaces the full soundtrack, including music and
      effects. See the guide on{" "}
      <Link className="underline" href="/how-to-dub-a-video">
        how to dub a video
      </Link>{" "}
      for the upload and download steps.
    </>,
  ],
] as const;
