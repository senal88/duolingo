/* Catálogo da voz gravada do Luiz Sena (projeto Avatar Lab), sintetizada
   localmente com Qwen3-TTS-12Hz-0.6B-Base (MLX Audio, sem API paga).
   Gerado automaticamente a partir de public/audio/luiz/manifest.json. */

export const VOZ_LUIZ_AVATAR_LAB_URI = 'avatar-lab:luiz-sena'
export const VOZ_NAVEGADOR_AUTO_URI = 'auto:navegador'
export const VOZ_LUIZ_AMOSTRA_ORIGINAL_URL =
  'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/amostra-original-ptbr.mp3'

export const VOZ_LUIZ_META = {
  nome: 'Luiz Sena · Avatar Lab',
  motor: 'Qwen3-TTS-12Hz-0.6B-Base (MLX Audio 0.4.7, local Apple M4)',
  modo: 'xvec',
  projetoId: '7a9deaa6dd5548b585daa2da36f7a727',
  assetSha256:
    '2de7e18d6b35c535d592f5c78270dadd34d2ee9d612abdbdec84dc70696a3a2f',
  assetSha256Curto: '2de7e18d6b35',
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
  backup:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/backup-54d00d8677.mp3',
  battery:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/battery-f3d1701e1d.mp3',
  beach:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/beach-ab36e84344.mp3',
  bill: 'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/bill-6232101675.mp3',
  booking:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/booking-001d057c49.mp3',
  breakfast:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/breakfast-7c58ea2536.mp3',
  brother:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/brother-0b4bd77cec.mp3',
  'can everyone see my screen before we begin?':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/can-everyone-see-my-screen-b-a9ee5c8f93.mp3',
  'can everyone see my screen?':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/can-everyone-see-my-screen-466eae29e9.mp3',
  'can we reschedule the call?':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/can-we-reschedule-the-call-740af0efe8.mp3',
  candidate:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/candidate-dda18a0e21.mp3',
  coach:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/coach-e0f167bc84.mp3',
  'could i have a quieter room, if possible?':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/could-i-have-a-quieter-room-68abc68298.mp3',
  'could i have the bill, please?':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/could-i-have-the-bill-please-13c489c414.mp3',
  'could i see the menu, please?':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/could-i-see-the-menu-please-6fb94b08a0.mp3',
  cousin:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/cousin-42e20cbe94.mp3',
  coworker:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/coworker-06c2de313d.mp3',
  customs:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/customs-45e285133b.mp3',
  daughter:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/daughter-4ed28f82ca.mp3',
  deadline:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/deadline-dfc8aeb398.mp3',
  dessert:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/dessert-6084392347.mp3',
  device:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/device-263a4dbe41.mp3',
  'did you watch the game yesterday?':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/did-you-watch-the-game-yeste-981f78da23.mp3',
  dinner:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/dinner-dda209044a.mp3',
  'do you like coffee? what time do you start work?':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/do-you-like-coffee-what-time-a99eb10aff.mp3',
  'do you like living in brazil?':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/do-you-like-living-in-brazil-e47d1f4548.mp3',
  download:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/download-68ff63fb82.mp3',
  email:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/email-82244417f9.mp3',
  experience:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/experience-53e5e7c5a8.mp3',
  father:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/father-88a1881f00.mp3',
  file: 'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/file-3b9c358f36.mp3',
  flight:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/flight-03b6b3e916.mp3',
  game: 'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/game-6ca5cab77e.mp3',
  gate: 'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/gate-c974e17b8e.mp3',
  goal: 'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/goal-0304523eff.mp3',
  goals:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/goals-b5b471c61b.mp3',
  grandmother:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/grandmother-c04d87aa70.mp3',
  'hello! this is your voice.':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/hello-this-is-your-voice-57df863d5d.mp3',
  "hi! i'm lily. how are you today?":
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/hi-i-m-lily-how-are-you-toda-76794bb78e.mp3',
  'hi, my name is ana and i am from brazil.':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/hi-my-name-is-ana-and-i-am-f-e930686474.mp3',
  hiring:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/hiring-b67edcdb95.mp3',
  hotel:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/hotel-8d53a3e367.mp3',
  'how do i get to the hotel?':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/how-do-i-get-to-the-hotel-1321797536.mp3',
  'how much is this? can i pay by card?':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/how-much-is-this-can-i-pay-b-7db461d64d.mp3',
  'i am here for the job interview.':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/i-am-here-for-the-job-interv-a7a466220f.mp3',
  'i am twenty-five years old.':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/i-am-twenty-five-years-old-03b7428a46.mp3',
  'i call my grandmother every week.':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/i-call-my-grandmother-every-4dca638b16.mp3',
  'i forgot my password again.':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/i-forgot-my-password-again-5b23036cac.mp3',
  'i go to the gym three times a week.':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/i-go-to-the-gym-three-times-10d8257a92.mp3',
  'i have a meeting at two.':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/i-have-a-meeting-at-two-d49c2f62de.mp3',
  'i have a reservation for two nights.':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/i-have-a-reservation-for-two-606ab15938.mp3',
  'i have five years of experience.':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/i-have-five-years-of-experie-9117c9606e.mp3',
  'i see your point, but i would suggest another approach.':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/i-see-your-point-but-i-would-5003f8e0ac.mp3',
  'i sent you the report by email.':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/i-sent-you-the-report-by-ema-cb3f646bae.mp3',
  'i want to talk about it.':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/i-want-to-talk-about-it-cdcbed7765.mp3',
  'i will send the summary by friday.':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/i-will-send-the-summary-by-f-3d8d41caed.mp3',
  'i would like a coffee, please.':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/i-would-like-a-coffee-please-6af9e24076.mp3',
  'i would like the grilled chicken.':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/i-would-like-the-grilled-chi-751713bc07.mp3',
  interview:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/interview-0254094234.mp3',
  link: 'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/link-b1b1bdb480.mp3',
  luggage:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/luggage-f59e7a4ed3.mp3',
  lunch:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/lunch-f3bb79e48a.mp3',
  manager:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/manager-6ee4a469cd.mp3',
  map: 'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/map-60be986175.mp3',
  match:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/match-4945a70fa7.mp3',
  meeting:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/meeting-0fd9243621.mp3',
  menu: 'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/menu-398991009d.mp3',
  mother:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/mother-cf0622ef2a.mp3',
  'my flight has been delayed by two hours.':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/my-flight-has-been-delayed-b-45641452b9.mp3',
  'my flight was delayed.':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/my-flight-was-delayed-629d64f52b.mp3',
  'my main strength is problem solving.':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/my-main-strength-is-problem-84d906763e.mp3',
  'my name is ana and i am from brazil.':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/my-name-is-ana-and-i-am-from-c47ccff356.mp3',
  'my sister is eighteen years old.':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/my-sister-is-eighteen-years-2021f5410e.mp3',
  'my sister lives near my mother.':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/my-sister-lives-near-my-moth-0701792122.mp3',
  'my son is six years old.':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/my-son-is-six-years-old-9e25d7bb25.mp3',
  'nice to meet you. where are you from?':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/nice-to-meet-you-where-are-y-bda56afcfd.mp3',
  'one last one - why are you learning english?':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/one-last-one-why-are-you-lea-3e8fe5c4fb.mp3',
  order:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/order-3eeb7e96e5.mp3',
  'our team won by two goals.':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/our-team-won-by-two-goals-3bcb0700d6.mp3',
  passport:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/passport-cbc471ca60.mp3',
  password:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/password-5e884898da.mp3',
  player:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/player-cdb59355f3.mp3',
  'please let me know if you have any questions.':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/please-let-me-know-if-you-ha-60968f3e97.mp3',
  'please send me the link.':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/please-send-me-the-link-9ce53daa95.mp3',
  position:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/position-5a45245950.mp3',
  project:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/project-244210e484.mp3',
  race: 'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/race-129ce50dd9.mp3',
  recipe:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/recipe-e1d8e55233.mp3',
  report:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/report-845e918313.mp3',
  resume:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/resume-a83a31320d.mp3',
  salary:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/salary-6384e43c02.mp3',
  schedule:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/schedule-5f72005e81.mp3',
  score:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/score-a575b79868.mp3',
  screen:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/screen-4cd6c29148.mp3',
  settings:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/settings-cde0fb0dec.mp3',
  'she works every day and drinks coffee in the morning.':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/she-works-every-day-and-drin-f36c1e822f.mp3',
  sister:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/sister-1980d3927f.mp3',
  skills:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/skills-32c1cf49a2.mp3',
  son: 'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/son-98aa667548.mp3',
  spicy:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/spicy-2efa64f917.mp3',
  strengths:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/strengths-c5bbbeefd2.mp3',
  task: 'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/task-0ebb429fa8.mp3',
  team: 'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/team-ca8b22d0db.mp3',
  'tell me more about it.':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/tell-me-more-about-it-3b1a797d27.mp3',
  'thanks for sending this over. i will review it and get back to you tomorrow.':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/thanks-for-sending-this-over-05c2191295.mp3',
  'that sounds great to me.':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/that-sounds-great-to-me-f08bda7c06.mp3',
  "that's a fair point. could we look at the numbers first?":
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/that-s-a-fair-point-could-we-51a9ab5576.mp3',
  'the check, please.':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/the-check-please-bdaab3fd44.mp3',
  'the deadline is on friday.':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/the-deadline-is-on-friday-91f1c4a4b0.mp3',
  'the update is downloading.':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/the-update-is-downloading-978221f16d.mp3',
  'this dish is not spicy, right?':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/this-dish-is-not-spicy-right-616bc081b5.mp3',
  ticket:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/ticket-1406942915.mp3',
  training:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/training-c2fb788c7d.mp3',
  'training starts at seven.':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/training-starts-at-seven-973a5b67fa.mp3',
  uncle:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/uncle-3107ea0301.mp3',
  update:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/update-2937013f21.mp3',
  waiter:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/waiter-9beb7c0bd9.mp3',
  'we have dinner together on sundays.':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/we-have-dinner-together-on-s-1fe7545b64.mp3',
  'what are you doing this weekend?':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/what-are-you-doing-this-week-6cdc73818e.mp3',
  'what do you think about it?':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/what-do-you-think-about-it-37cec2f05c.mp3',
  'when do you need an answer?':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/when-do-you-need-an-answer-e382beefc4.mp3',
  'where is the boarding gate?':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/where-is-the-boarding-gate-a9507c0ad5.mp3',
  'where is the station, and how far is it?':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/where-is-the-station-and-how-b5ebd7d552.mp3',
  'where is the station? go straight and turn left.':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/where-is-the-station-go-stra-056c7233f2.mp3',
  wife: 'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/wife-9d52a3c8e4.mp3',
  workout:
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/workout-b10c94bd8a.mp3',
  'would you like anything else?':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/would-you-like-anything-else-d830f1a9df.mp3',
  'your flight has been delayed by two hours.':
    'https://supabase.senamfo.com.br/storage/v1/object/public/duolingo-voz-luiz/your-flight-has-been-delayed-929ff95aa2.mp3',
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
