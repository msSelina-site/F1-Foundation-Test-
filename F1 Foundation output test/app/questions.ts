export type Question = {
  id: number;
  section: "A" | "B" | "C" | "D" | "E";
  prompt: string;
  hint?: string;
  choices?: string[];
  openReview?: boolean;
};

export const sectionInfo = {
  A: { title: "Common & Proper Nouns", subtitle: "普通名词与专有名词", accent: "#ef4f91" },
  B: { title: "Pronouns · Recognition", subtitle: "代词辨认", accent: "#f59d2a" },
  C: { title: "Pronouns · Application", subtitle: "代词应用", accent: "#8b5cf6" },
  D: { title: "Prepositions", subtitle: "时间与地点介词", accent: "#0ea5a8" },
  E: { title: "Error Correction", subtitle: "语法改错", accent: "#3868d9" },
} as const;

export const questions: Question[] = [
  { id: 1, section: "A", prompt: "My teacher is very friendly. Identify the noun ‘teacher’.", choices: ["Common", "Proper"] },
  { id: 2, section: "A", prompt: "We visited Melaka last Sunday. Identify the noun ‘Melaka’.", choices: ["Common", "Proper"] },
  { id: 3, section: "A", prompt: "My birthday is in December. Identify the noun ‘December’.", choices: ["Common", "Proper"] },
  { id: 4, section: "A", prompt: "She bought a new dress. Identify the noun ‘dress’.", choices: ["Common", "Proper"] },
  { id: 5, section: "A", prompt: "Daniel plays basketball every evening. Identify the noun ‘Daniel’.", choices: ["Common", "Proper"] },
  { id: 6, section: "A", prompt: "My friend is very helpful.", hint: "Replace ‘my friend’ with a suitable proper noun. Rewrite the whole sentence.", openReview: true },
  { id: 7, section: "A", prompt: "We are going to another country next month.", hint: "Replace ‘another country’ with a suitable proper noun. Rewrite the whole sentence.", openReview: true },
  { id: 8, section: "A", prompt: "My favourite city is beautiful.", hint: "Replace ‘my favourite city’ with a suitable proper noun. Rewrite the whole sentence.", openReview: true },
  { id: 9, section: "A", prompt: "I watched a movie yesterday.", hint: "Replace ‘a movie’ with a suitable proper noun. Rewrite the whole sentence.", openReview: true },
  { id: 10, section: "A", prompt: "My birthday falls in this month.", hint: "Replace ‘this month’ with a suitable proper noun. Rewrite the whole sentence.", openReview: true },
  { id: 11, section: "B", prompt: "Sarah is my classmate. ___ is very kind.", choices: ["She", "Her", "Hers"] },
  { id: 12, section: "B", prompt: "My father bought ___ a new bicycle.", choices: ["I", "me", "my"] },
  { id: 13, section: "B", prompt: "The boys are playing football. ___ are having fun.", choices: ["They", "Them", "Their"] },
  { id: 14, section: "B", prompt: "This is ___ favourite shirt.", choices: ["he", "him", "his"] },
  { id: 15, section: "B", prompt: "The blue water bottle belongs to me. It is ___.", choices: ["my", "me", "mine"] },
  { id: 16, section: "B", prompt: "My sister made the birthday cake by ___.", choices: ["her", "hers", "herself"] },
  { id: 17, section: "B", prompt: "The teacher gave ___ some homework.", choices: ["we", "us", "our"] },
  { id: 18, section: "B", prompt: "The cat is licking ___ paws.", choices: ["it", "its", "itself"] },
  { id: 19, section: "B", prompt: "These books belong to the girls. They are ___.", choices: ["their", "them", "theirs"] },
  { id: 20, section: "B", prompt: "We decorated the classroom by ___.", choices: ["us", "ours", "ourselves"] },
  { id: 21, section: "C", prompt: "___ am excited about the school trip.", hint: "Clue: I" },
  { id: 22, section: "C", prompt: "Mrs Tan teaches ___ English every Monday.", hint: "Clue: we" },
  { id: 23, section: "C", prompt: "Adam forgot to bring ___ homework to school.", hint: "Clue: he" },
  { id: 24, section: "C", prompt: "This pencil case belongs to Susan. It is ___.", hint: "Clue: she" },
  { id: 25, section: "C", prompt: "The children prepared the food by ___.", hint: "Clue: they" },
  { id: 26, section: "C", prompt: "My parents are busy. I will help ___ with the housework.", hint: "Clue: they" },
  { id: 27, section: "C", prompt: "___ are going to the library after school.", hint: "Clue: we" },
  { id: 28, section: "C", prompt: "This is my pet rabbit. ___ ears are very long.", hint: "Clue: it" },
  { id: 29, section: "C", prompt: "The house belongs to my family and me. It is ___.", hint: "Clue: we" },
  { id: 30, section: "C", prompt: "I completed the project by ___.", hint: "Clue: I" },
  { id: 31, section: "D", prompt: "My English lesson starts ___ 8.30 a.m.", choices: ["in", "on", "at"] },
  { id: 32, section: "D", prompt: "We usually go jogging ___ the morning.", choices: ["in", "on", "at"] },
  { id: 33, section: "D", prompt: "The school concert will be held ___ Friday.", choices: ["in", "on", "at"] },
  { id: 34, section: "D", prompt: "My brother was born ___ 2014.", choices: ["in", "on", "at"] },
  { id: 35, section: "D", prompt: "Our family will celebrate my birthday ___ 15 December.", choices: ["in", "on", "at"] },
  { id: 36, section: "D", prompt: "The keys are ___ my school bag.", choices: ["in", "on", "at"] },
  { id: 37, section: "D", prompt: "There is a beautiful painting ___ the wall.", choices: ["in", "on", "at"] },
  { id: 38, section: "D", prompt: "My mother is waiting for me ___ the bus stop.", choices: ["in", "on", "at"] },
  { id: 39, section: "D", prompt: "My uncle lives ___ Malaysia.", choices: ["in", "on", "at"] },
  { id: 40, section: "D", prompt: "The children are sitting ___ the floor.", choices: ["in", "on", "at"] },
  { id: 41, section: "E", prompt: "My family visited penang last week.", hint: "Write only the correct replacement word." },
  { id: 42, section: "E", prompt: "Her is my new English teacher.", hint: "Write only the correct replacement word." },
  { id: 43, section: "E", prompt: "The teacher asked they to clean the classroom.", hint: "Write only the correct replacement word." },
  { id: 44, section: "E", prompt: "This is mine favourite book.", hint: "Write only the correct replacement word." },
  { id: 45, section: "E", prompt: "The red bicycle belongs to Jack. It is him.", hint: "Write only the correct replacement word." },
  { id: 46, section: "E", prompt: "We completed the project by ourself.", hint: "Write only the correct replacement word." },
  { id: 47, section: "E", prompt: "My birthday is at July.", hint: "Write only the correct replacement word." },
  { id: 48, section: "E", prompt: "The meeting starts on 9 a.m.", hint: "Write only the correct replacement word." },
  { id: 49, section: "E", prompt: "There is a clock in the wall.", hint: "Write only the correct replacement word." },
  { id: 50, section: "E", prompt: "We have English lessons in Monday.", hint: "Write only the correct replacement word." },
];

export const openQuestionIndexes = [5, 6, 7, 8, 9];
