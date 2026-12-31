/* Catálogo da voz gravada do Luiz Sena (projeto Avatar Lab), sintetizada
   localmente com Qwen3-TTS-12Hz-0.6B-Base (MLX Audio, sem API paga).
   Gerado automaticamente a partir de public/audio/luiz/manifest.json. */

export const VOZ_LUIZ_AVATAR_LAB_URI = 'avatar-lab:luiz-sena'
export const VOZ_NAVEGADOR_AUTO_URI = 'auto:navegador'
export const VOZ_LUIZ_AMOSTRA_ORIGINAL_URL = "/audio/luiz/amostra-original-ptbr.mp3"

export const VOZ_LUIZ_META = {
  nome: 'Luiz Sena · Avatar Lab',
  motor: "Qwen3-TTS-12Hz-0.6B-Base (MLX Audio 0.4.7, local Apple M4)",
  modo: "xvec",
  projetoId: "7a9deaa6dd5548b585daa2da36f7a727",
  assetSha256: "2de7e18d6b35c535d592f5c78270dadd34d2ee9d612abdbdec84dc70696a3a2f",
  assetSha256Curto: "2de7e18d6b35",
  totalClipes: 128,
} as const

/** Normaliza texto para busca determinística no catálogo gravado. */
export const normalizarTextoVoz = (texto: string): string =>
  texto
    .trim()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\s+/g, ' ')
    .toLowerCase()

/** Retorna true quando a voz selecionada é a voz padrão do Avatar Lab. */
export const ehVozAvatarLuiz = (uri?: string | null): boolean =>
  !uri || uri === VOZ_LUIZ_AVATAR_LAB_URI

export const mapaAudioLuiz: Record<string, string> = {
  "backup": "/audio/luiz/backup-54d00d8677.mp3",
  "battery": "/audio/luiz/battery-f3d1701e1d.mp3",
  "beach": "/audio/luiz/beach-ab36e84344.mp3",
  "bill": "/audio/luiz/bill-6232101675.mp3",
  "booking": "/audio/luiz/booking-001d057c49.mp3",
  "breakfast": "/audio/luiz/breakfast-7c58ea2536.mp3",
  "brother": "/audio/luiz/brother-0b4bd77cec.mp3",
  "can everyone see my screen before we begin?": "/audio/luiz/can-everyone-see-my-screen-b-a9ee5c8f93.mp3",
  "can everyone see my screen?": "/audio/luiz/can-everyone-see-my-screen-466eae29e9.mp3",
  "can we reschedule the call?": "/audio/luiz/can-we-reschedule-the-call-740af0efe8.mp3",
  "candidate": "/audio/luiz/candidate-dda18a0e21.mp3",
  "coach": "/audio/luiz/coach-e0f167bc84.mp3",
  "could i have a quieter room, if possible?": "/audio/luiz/could-i-have-a-quieter-room-68abc68298.mp3",
  "could i have the bill, please?": "/audio/luiz/could-i-have-the-bill-please-13c489c414.mp3",
  "could i see the menu, please?": "/audio/luiz/could-i-see-the-menu-please-6fb94b08a0.mp3",
  "cousin": "/audio/luiz/cousin-42e20cbe94.mp3",
  "coworker": "/audio/luiz/coworker-06c2de313d.mp3",
  "customs": "/audio/luiz/customs-45e285133b.mp3",
  "daughter": "/audio/luiz/daughter-4ed28f82ca.mp3",
  "deadline": "/audio/luiz/deadline-dfc8aeb398.mp3",
  "dessert": "/audio/luiz/dessert-6084392347.mp3",
  "device": "/audio/luiz/device-263a4dbe41.mp3",
  "did you watch the game yesterday?": "/audio/luiz/did-you-watch-the-game-yeste-981f78da23.mp3",
  "dinner": "/audio/luiz/dinner-dda209044a.mp3",
  "do you like coffee? what time do you start work?": "/audio/luiz/do-you-like-coffee-what-time-a99eb10aff.mp3",
  "do you like living in brazil?": "/audio/luiz/do-you-like-living-in-brazil-e47d1f4548.mp3",
  "download": "/audio/luiz/download-68ff63fb82.mp3",
  "email": "/audio/luiz/email-82244417f9.mp3",
  "experience": "/audio/luiz/experience-53e5e7c5a8.mp3",
  "father": "/audio/luiz/father-88a1881f00.mp3",
  "file": "/audio/luiz/file-3b9c358f36.mp3",
  "flight": "/audio/luiz/flight-03b6b3e916.mp3",
  "game": "/audio/luiz/game-6ca5cab77e.mp3",
  "gate": "/audio/luiz/gate-c974e17b8e.mp3",
  "goal": "/audio/luiz/goal-0304523eff.mp3",
  "goals": "/audio/luiz/goals-b5b471c61b.mp3",
  "grandmother": "/audio/luiz/grandmother-c04d87aa70.mp3",
  "hello! this is your voice.": "/audio/luiz/hello-this-is-your-voice-57df863d5d.mp3",
  "hi! i'm lily. how are you today?": "/audio/luiz/hi-i-m-lily-how-are-you-toda-76794bb78e.mp3",
  "hi, my name is ana and i am from brazil.": "/audio/luiz/hi-my-name-is-ana-and-i-am-f-e930686474.mp3",
  "hiring": "/audio/luiz/hiring-b67edcdb95.mp3",
  "hotel": "/audio/luiz/hotel-8d53a3e367.mp3",
  "how do i get to the hotel?": "/audio/luiz/how-do-i-get-to-the-hotel-1321797536.mp3",
  "how much is this? can i pay by card?": "/audio/luiz/how-much-is-this-can-i-pay-b-7db461d64d.mp3",
  "i am here for the job interview.": "/audio/luiz/i-am-here-for-the-job-interv-a7a466220f.mp3",
  "i am twenty-five years old.": "/audio/luiz/i-am-twenty-five-years-old-03b7428a46.mp3",
  "i call my grandmother every week.": "/audio/luiz/i-call-my-grandmother-every-4dca638b16.mp3",
  "i forgot my password again.": "/audio/luiz/i-forgot-my-password-again-5b23036cac.mp3",
  "i go to the gym three times a week.": "/audio/luiz/i-go-to-the-gym-three-times-10d8257a92.mp3",
  "i have a meeting at two.": "/audio/luiz/i-have-a-meeting-at-two-d49c2f62de.mp3",
  "i have a reservation for two nights.": "/audio/luiz/i-have-a-reservation-for-two-606ab15938.mp3",
  "i have five years of experience.": "/audio/luiz/i-have-five-years-of-experie-9117c9606e.mp3",
  "i see your point, but i would suggest another approach.": "/audio/luiz/i-see-your-point-but-i-would-5003f8e0ac.mp3",
  "i sent you the report by email.": "/audio/luiz/i-sent-you-the-report-by-ema-cb3f646bae.mp3",
  "i want to talk about it.": "/audio/luiz/i-want-to-talk-about-it-cdcbed7765.mp3",
  "i will send the summary by friday.": "/audio/luiz/i-will-send-the-summary-by-f-3d8d41caed.mp3",
  "i would like a coffee, please.": "/audio/luiz/i-would-like-a-coffee-please-6af9e24076.mp3",
  "i would like the grilled chicken.": "/audio/luiz/i-would-like-the-grilled-chi-751713bc07.mp3",
  "interview": "/audio/luiz/interview-0254094234.mp3",
  "link": "/audio/luiz/link-b1b1bdb480.mp3",
  "luggage": "/audio/luiz/luggage-f59e7a4ed3.mp3",
  "lunch": "/audio/luiz/lunch-f3bb79e48a.mp3",
  "manager": "/audio/luiz/manager-6ee4a469cd.mp3",
  "map": "/audio/luiz/map-60be986175.mp3",
  "match": "/audio/luiz/match-4945a70fa7.mp3",
  "meeting": "/audio/luiz/meeting-0fd9243621.mp3",
  "menu": "/audio/luiz/menu-398991009d.mp3",
  "mother": "/audio/luiz/mother-cf0622ef2a.mp3",
  "my flight has been delayed by two hours.": "/audio/luiz/my-flight-has-been-delayed-b-45641452b9.mp3",
  "my flight was delayed.": "/audio/luiz/my-flight-was-delayed-629d64f52b.mp3",
  "my main strength is problem solving.": "/audio/luiz/my-main-strength-is-problem-84d906763e.mp3",
  "my name is ana and i am from brazil.": "/audio/luiz/my-name-is-ana-and-i-am-from-c47ccff356.mp3",
  "my sister is eighteen years old.": "/audio/luiz/my-sister-is-eighteen-years-2021f5410e.mp3",
  "my sister lives near my mother.": "/audio/luiz/my-sister-lives-near-my-moth-0701792122.mp3",
  "my son is six years old.": "/audio/luiz/my-son-is-six-years-old-9e25d7bb25.mp3",
  "nice to meet you. where are you from?": "/audio/luiz/nice-to-meet-you-where-are-y-bda56afcfd.mp3",
  "one last one - why are you learning english?": "/audio/luiz/one-last-one-why-are-you-lea-3e8fe5c4fb.mp3",
  "order": "/audio/luiz/order-3eeb7e96e5.mp3",
  "our team won by two goals.": "/audio/luiz/our-team-won-by-two-goals-3bcb0700d6.mp3",
  "passport": "/audio/luiz/passport-cbc471ca60.mp3",
  "password": "/audio/luiz/password-5e884898da.mp3",
  "player": "/audio/luiz/player-cdb59355f3.mp3",
  "please let me know if you have any questions.": "/audio/luiz/please-let-me-know-if-you-ha-60968f3e97.mp3",
  "please send me the link.": "/audio/luiz/please-send-me-the-link-9ce53daa95.mp3",
  "position": "/audio/luiz/position-5a45245950.mp3",
  "project": "/audio/luiz/project-244210e484.mp3",
  "race": "/audio/luiz/race-129ce50dd9.mp3",
  "recipe": "/audio/luiz/recipe-e1d8e55233.mp3",
  "report": "/audio/luiz/report-845e918313.mp3",
  "resume": "/audio/luiz/resume-a83a31320d.mp3",
  "salary": "/audio/luiz/salary-6384e43c02.mp3",
  "schedule": "/audio/luiz/schedule-5f72005e81.mp3",
  "score": "/audio/luiz/score-a575b79868.mp3",
  "screen": "/audio/luiz/screen-4cd6c29148.mp3",
  "settings": "/audio/luiz/settings-cde0fb0dec.mp3",
  "she works every day and drinks coffee in the morning.": "/audio/luiz/she-works-every-day-and-drin-f36c1e822f.mp3",
  "sister": "/audio/luiz/sister-1980d3927f.mp3",
  "skills": "/audio/luiz/skills-32c1cf49a2.mp3",
  "son": "/audio/luiz/son-98aa667548.mp3",
  "spicy": "/audio/luiz/spicy-2efa64f917.mp3",
  "strengths": "/audio/luiz/strengths-c5bbbeefd2.mp3",
  "task": "/audio/luiz/task-0ebb429fa8.mp3",
  "team": "/audio/luiz/team-ca8b22d0db.mp3",
  "tell me more about it.": "/audio/luiz/tell-me-more-about-it-3b1a797d27.mp3",
  "thanks for sending this over. i will review it and get back to you tomorrow.": "/audio/luiz/thanks-for-sending-this-over-05c2191295.mp3",
  "that sounds great to me.": "/audio/luiz/that-sounds-great-to-me-f08bda7c06.mp3",
  "that's a fair point. could we look at the numbers first?": "/audio/luiz/that-s-a-fair-point-could-we-51a9ab5576.mp3",
  "the check, please.": "/audio/luiz/the-check-please-bdaab3fd44.mp3",
  "the deadline is on friday.": "/audio/luiz/the-deadline-is-on-friday-91f1c4a4b0.mp3",
  "the update is downloading.": "/audio/luiz/the-update-is-downloading-978221f16d.mp3",
  "this dish is not spicy, right?": "/audio/luiz/this-dish-is-not-spicy-right-616bc081b5.mp3",
  "ticket": "/audio/luiz/ticket-1406942915.mp3",
  "training": "/audio/luiz/training-c2fb788c7d.mp3",
  "training starts at seven.": "/audio/luiz/training-starts-at-seven-973a5b67fa.mp3",
  "uncle": "/audio/luiz/uncle-3107ea0301.mp3",
  "update": "/audio/luiz/update-2937013f21.mp3",
  "waiter": "/audio/luiz/waiter-9beb7c0bd9.mp3",
  "we have dinner together on sundays.": "/audio/luiz/we-have-dinner-together-on-s-1fe7545b64.mp3",
  "what are you doing this weekend?": "/audio/luiz/what-are-you-doing-this-week-6cdc73818e.mp3",
  "what do you think about it?": "/audio/luiz/what-do-you-think-about-it-37cec2f05c.mp3",
  "when do you need an answer?": "/audio/luiz/when-do-you-need-an-answer-e382beefc4.mp3",
  "where is the boarding gate?": "/audio/luiz/where-is-the-boarding-gate-a9507c0ad5.mp3",
  "where is the station, and how far is it?": "/audio/luiz/where-is-the-station-and-how-b5ebd7d552.mp3",
  "where is the station? go straight and turn left.": "/audio/luiz/where-is-the-station-go-stra-056c7233f2.mp3",
  "wife": "/audio/luiz/wife-9d52a3c8e4.mp3",
  "workout": "/audio/luiz/workout-b10c94bd8a.mp3",
  "would you like anything else?": "/audio/luiz/would-you-like-anything-else-d830f1a9df.mp3",
  "your flight has been delayed by two hours.": "/audio/luiz/your-flight-has-been-delayed-929ff95aa2.mp3",
}

/** Resolve o arquivo MP3 gravado para a frase, ou null para fallback. */
export const resolverAudioLuiz = (texto: string): string | null => {
  const chave = normalizarTextoVoz(texto)
  if (!chave) return null
  if (chave in mapaAudioLuiz) return mapaAudioLuiz[chave]
  const semPonto = chave.replace(/[.!?]+$/, '').trim()
  if (semPonto in mapaAudioLuiz) return mapaAudioLuiz[semPonto]
  const comPonto = `${semPonto}.`
  if (comPonto in mapaAudioLuiz) return mapaAudioLuiz[comPonto]
  return null
}
