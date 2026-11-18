/** Bible quiz bank (KJV). `answer` is the index into `options`. Add questions freely. */

export interface QuizQuestion {
  question: string;
  options: [string, string, string, string];
  answer: 0 | 1 | 2 | 3;
  reference: string;
}

export const QUIZ: readonly QuizQuestion[] = [
  { question: "Who was king of Salem and priest of the most high God?", options: ["Abimelech", "Melchizedek", "Jethro", "Eli"], answer: 1, reference: "Genesis 14:18" },
  { question: "How old was Methuselah when he died?", options: ["930", "950", "969", "912"], answer: 2, reference: "Genesis 5:27" },
  { question: "Who “walked with God: and he was not; for God took him”?", options: ["Elijah", "Enoch", "Noah", "Moses"], answer: 1, reference: "Genesis 5:24" },
  { question: "For how many days and nights did it rain in the flood?", options: ["7", "40", "150", "12"], answer: 1, reference: "Genesis 7:12" },
  { question: "In Genesis 6:4, who were “in the earth in those days”?", options: ["Prophets", "Kings", "Giants", "Shepherds"], answer: 2, reference: "Genesis 6:4" },
  { question: "“Thou art a priest for ever after the order of …”", options: ["Aaron", "Levi", "Melchizedek", "Zadok"], answer: 2, reference: "Psalm 110:4" },
  { question: "What is the shortest verse in the King James Bible?", options: ["Jesus wept.", "Pray without ceasing.", "Rejoice evermore.", "God is love."], answer: 0, reference: "John 11:35" },
  { question: "Which book says, “It is the glory of God to conceal a thing”?", options: ["Ecclesiastes", "Job", "Psalms", "Proverbs"], answer: 3, reference: "Proverbs 25:2" },
  { question: "How many books are in the King James Bible?", options: ["39", "66", "73", "27"], answer: 1, reference: "Old + New Testament" },
  { question: "What did Abram give Melchizedek?", options: ["Tithes of all", "His firstborn", "A golden calf", "His sword"], answer: 0, reference: "Genesis 14:20" },
  { question: "Who interpreted Nebuchadnezzar's dream of the great image?", options: ["Ezekiel", "Joseph", "Daniel", "Jeremiah"], answer: 2, reference: "Daniel 2" },
  { question: "How many sons did Noah have?", options: ["Two", "Three", "Four", "Twelve"], answer: 1, reference: "Genesis 6:10" },
  { question: "Which prophet went up by a whirlwind into heaven?", options: ["Elisha", "Isaiah", "Elijah", "Enoch"], answer: 2, reference: "2 Kings 2:11" },
  { question: "“Faith is the substance of things hoped for” is found in which book?", options: ["Romans", "Hebrews", "James", "Galatians"], answer: 1, reference: "Hebrews 11:1" },
  { question: "Which disciple walked on the water to go to Jesus?", options: ["John", "Andrew", "Peter", "Thomas"], answer: 2, reference: "Matthew 14:29" },
  { question: "How many seals were on the book in the right hand of him that sat on the throne?", options: ["Three", "Seven", "Ten", "Twelve"], answer: 1, reference: "Revelation 5:1" },
  { question: "Which book begins, “In the beginning was the Word”?", options: ["Genesis", "1 John", "John", "Hebrews"], answer: 2, reference: "John 1:1" },
  { question: "From which tribe did the priesthood of Aaron come?", options: ["Judah", "Levi", "Benjamin", "Joseph"], answer: 1, reference: "Exodus 4:14; Numbers 3" },
  { question: "Melchizedek was “without father, without mother, without …”", options: ["sin", "descent", "a kingdom", "a temple"], answer: 1, reference: "Hebrews 7:3" },
  { question: "Strong's G26, the love of 1 Corinthians 13, is the Greek word …", options: ["eros", "phileo", "agape", "storge"], answer: 2, reference: "1 Corinthians 13" },
  { question: "What did Jacob see reaching from earth to heaven at Bethel?", options: ["A pillar of fire", "A ladder", "A rainbow", "A chariot"], answer: 1, reference: "Genesis 28:12" },
  { question: "Who was the father of Methuselah?", options: ["Lamech", "Enoch", "Seth", "Jared"], answer: 1, reference: "Genesis 5:21" },
  { question: "“As the days of Noe were, so shall also the coming of …” whom?", options: ["the Son of man", "the Antichrist", "the Comforter", "Elias"], answer: 0, reference: "Matthew 24:37" },
  { question: "How many years did the children of Israel wander in the wilderness?", options: ["7", "40", "70", "400"], answer: 1, reference: "Numbers 14:33" },
];

/** Well-known verses for the Verse Scramble game. */
export const SCRAMBLE_REFERENCES: readonly string[] = [
  "John 3:16", "Genesis 1:1", "Psalm 23:1", "Proverbs 3:5", "Hebrews 11:1", "Matthew 6:33",
  "Romans 8:28", "Philippians 4:13", "Isaiah 40:31", "John 1:1", "Proverbs 25:2", "Hebrews 7:3",
  "Psalm 119:105", "Jeremiah 33:3", "Amos 3:7", "Daniel 12:4",
];
