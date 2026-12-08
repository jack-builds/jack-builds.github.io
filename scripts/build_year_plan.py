#!/usr/bin/env python3
"""
Generates the Listening Year: a dated, day-by-day listening plan.

Output:
  src/data/year-plan.json   -> the app reads this
  src/data/year-plan.md     -> printable master list

Edit ALBUMS / CHAPTERS and re-run. Dates are derived, never hand-written.
"""
import json
from datetime import date, timedelta
from pathlib import Path

START = date(2026, 12, 14)   # Day 1 — a Monday
DAYS = 365

# ---------------------------------------------------------------- chapters
# One per calendar month. `null` months are the prelude + audit.
CHAPTERS = {
    "prelude": dict(
        name="Prelude",
        thesis="Three weeks to calibrate. Every album this year has to survive comparison "
               "with Turnpike, so start by hearing what that standard actually is.",
    ),
    "ancestors": dict(
        name="Ancestors",
        thesis="Red dirt didn't come from nowhere. Four Texas songwriters who built the "
               "thing you love, back when a record was a room full of players and a story.",
    ),
    "saltwater": dict(
        name="Saltwater",
        thesis="The Jack Johnson years, but from the deep end. Same warmth, more band, "
               "no autopilot.",
    ),
    "island": dict(
        name="Island Time",
        thesis="Reggae as a rhythm section, not a mood. Roots first, then the California "
               "lineage that led you there.",
    ),
    "storytellers": dict(
        name="Storytellers",
        thesis="The band-first test applied to writers. Every act this month has a rhythm "
               "section that could play the song without the voice.",
    ),
    "high_lonesome": dict(
        name="High Lonesome",
        thesis="Bluegrass is the one genre where the players are always better than the "
               "song. Listen to what they do in the gaps.",
    ),
    "red_dirt": dict(
        name="Red Dirt Deep",
        thesis="Your canon, but the records under it. The ones that made the sound before "
               "you arrived.",
    ),
    "neon": dict(
        name="Neon",
        thesis="1990s country: the era where the band was still the band and the song was "
               "still a story. This is your 2013 cutoff, tested properly.",
    ),
    "modern": dict(
        name="Modern That Works",
        thesis="Post-2013 country that passes the band test. Proof the cutoff is about "
               "production and posture, not the year.",
    ),
    "wide_world": dict(
        name="Wide World",
        thesis="Four records that prove groove is not an American property. No lyrics "
               "required to follow a rhythm.",
    ),
    "instrumental": dict(
        name="Instrumental",
        thesis="The Focus playlist, expanded. If you can listen to an hour with no words, "
               "your attention is doing something new.",
    ),
    "church": dict(
        name="Church",
        thesis="The music you stopped listening to, taken seriously. Hymn tradition first, "
               "then the voices that carried it.",
    ),
    "audit": dict(
        name="Audit",
        thesis="Two weeks to find out what actually stuck, and to write down the laws this "
               "year taught you.",
    ),
}

# ---------------------------------------------------------------- albums
# why       -> one sentence, why this record and not another
# listen    -> the single thing to listen for
# tracks    -> start here (2-3)
# against   -> something he already loves, for the Wednesday comparison
ALBUMS = [
    # ---------------- PRELUDE (3)
    dict(ch="prelude", artist="Turnpike Troubadours", album="A Long Way from Your Heart",
         year=2017,
         why="The calibration record. If a new album doesn't make you feel the way this one "
             "does at its best, it isn't a keeper yet.",
         listen="the fiddle answering the vocal — when it plays, it's a reply, not decoration",
         tracks=["Pay No Rent", "The Housefire", "Sunday Morning Paper"],
         against="your own 80 plays of Pay No Rent — know what you're measuring against"),
    dict(ch="prelude", artist="Flatland Cavalry", album="Humble Folks", year=2016,
         why="Red dirt with the pedal steel doing the talking. Close enough to your canon to "
             "judge, far enough to hear something new.",
         listen="how much space the band leaves — nobody fills the gaps",
         tracks=["A Life Where We Work Out", "Humble Folks", "One I Want"],
         against="Turnpike's 'Good Lord Lorrie' — which one tells you more with less"),
    dict(ch="prelude", artist="Zach Top", album="Cold Beer & Country Music", year=2024,
         why="A 2024 record that sounds like 1994. The test case for your whole 'modern is "
             "dead' belief.",
         listen="the telecaster and the straight-ahead shuffle — this is a band, tracked live",
         tracks=["Sounds Like the Radio", "Cold Beer & Country Music", "Bad Luck"],
         against="Alan Jackson's 'Chattahoochee' — same swing, thirty years apart"),

    # ---------------- ANCESTORS (4)
    dict(ch="ancestors", artist="Guy Clark", album="Old No. 1", year=1975,
         why="The songwriter other songwriters quote. Nothing on this record is performed at "
             "you; it's all just true.",
         listen="the guitar playing is the accompaniment to the sentence, not the other way round",
         tracks=["Desperados Waiting for a Train", "L.A. Freeway", "Texas 1947"],
         against="Turnpike's 'The Bird Hunters' — the same trick, forty years later"),
    dict(ch="ancestors", artist="Townes Van Zandt", album="Townes Van Zandt", year=1969,
         why="The darkest of the four and the reason the others sound hopeful. One voice, one "
             "guitar, no rescue.",
         listen="how little he does — the silence between lines is doing work",
         tracks=["Waitin' Around to Die", "For the Sake of the Song", "I'll Be Here in the Morning"],
         against="anything on your red dirt canon — notice how much more the band usually does"),
    dict(ch="ancestors", artist="John Prine", album="John Prine", year=1971,
         why="Funny and devastating in the same verse. The model for every writer who wants to "
             "be plainspoken without being simple.",
         listen="the jokes land on the beat — comedy is a rhythm skill",
         tracks=["Sam Stone", "Paradise", "Angel from Montgomery"],
         against="'The Galway Girl' — the same storyteller warmth, different accent"),
    dict(ch="ancestors", artist="Jerry Jeff Walker", album="Viva Terlingua", year=1973,
         why="Recorded live in a Texas dancehall, and it sounds like it. This is the actual "
             "birth certificate of the scene you live in.",
         listen="the room — crowd, clink, bleed between mics. It's a document, not a product",
         tracks=["Up Against the Wall, Redneck Mother", "Desperados Waiting for a Train",
                 "London Homesick Blues"],
         against="Turnpike's live record — how much of the room survived the production"),

    # ---------------- SALTWATER (4)
    dict(ch="saltwater", artist="Jack Johnson", album="Sleep Through the Static", year=2008,
         why="The Jack Johnson record you probably skipped, and the one where the band is "
             "loudest. Re-embrace without going back to the four songs you wore out.",
         listen="electric guitar and drums in a Jack Johnson record — the surf is still there, "
                "the volume isn't",
         tracks=["Hope", "Sleep Through the Static", "If I Had Eyes"],
         against="'Bubble Toes' — what changed in eight years"),
    dict(ch="saltwater", artist="Ben Harper", album="Fight for Your Mind", year=1995,
         why="The slide guitar that made the whole acoustic-surf thing possible. Heavier and "
             "stranger than the records it inspired.",
         listen="the Weissenborn — it sounds like a lap steel that learned to whisper",
         tracks=["Ground on Down", "Burn One Down", "Another Lonely Day"],
         against="'Flake' — same acoustic warmth, much less patience"),
    dict(ch="saltwater", artist="Donavon Frankenreiter", album="Donavon Frankenreiter", year=2004,
         why="Produced by Jack Johnson and overshadowed by him. Straightforward, sunny, and a "
             "good test of whether you like the sound or just the man.",
         listen="how simple the arrangements are — almost nothing happens, and it still works",
         tracks=["Free", "It Don't Matter", "On My Mind"],
         against="'Sitting, Waiting, Wishing' — do you still like this in someone else's hands"),
    dict(ch="saltwater", artist="Mason Jennings", album="Mason Jennings", year=2000,
         why="The one with the actual songs underneath. More folk than surf, and the writing "
             "holds up without the beach.",
         listen="the fingerpicking pattern stays the same while the melody moves — that's craft",
         tracks=["Butterfly", "Darkness Between the Fireflies", "The Ballad of Paul and Sheila"],
         against="'Banana Pancakes' — which one would survive without the mood"),

    # ---------------- ISLAND (5)
    dict(ch="island", artist="The Wailers", album="Catch a Fire", year=1973,
         why="The record that turned reggae into a band music. Before this, it was singles; "
             "after it, it was albums.",
         listen="the organ bubble — it hits on the offbeat and that's the whole genre",
         tracks=["Concrete Jungle", "Stir It Up", "Kinky Reggae"],
         against="Stick Figure — how much more the Wailers leave empty"),
    dict(ch="island", artist="Toots & the Maytals", album="Funky Kingston", year=1973,
         why="Reggae that's actually soul. Toots screams like a gospel singer and the band "
             "keeps up.",
         listen="the vocals are the loudest thing in the mix — rare for the era",
         tracks=["Funky Kingston", "Pressure Drop", "54-46 Was My Number"],
         against="'Weight of Sound' — which one makes you move without noticing"),
    dict(ch="island", artist="Sublime", album="40oz. to Freedom", year=1992,
         why="The bridge between reggae and the California thing you had a phase of. Sloppy, "
             "long, and full of ideas.",
         listen="the ska upstroke — it's punk tempo with a reggae accent",
         tracks=["Badfish", "40oz. to Freedom", "Smoke Two Joints"],
         against="your Stick Figure phase — same audience, different decade"),
    dict(ch="island", artist="Slightly Stoopid", album="Closer to the Sun", year=2005,
         why="The record that kept the sound alive between Sublime and Stick Figure. Mostly "
             "grooves, very little ambition, which is the point.",
         listen="the bass is the lead instrument for whole stretches",
         tracks=["Closer to the Sun", "Wiseman", "Bandelero"],
         against="'Once in a Lifetime' — one is a song, one is a vibe. Which do you want"),
    dict(ch="island", artist="Stick Figure", album="Set in Stone", year=2015,
         why="The one you already love, played against everything else this month. Earned "
             "re-embrace rather than nostalgia.",
         listen="how clean it is — every element has its own pocket and nothing overlaps",
         tracks=["Smoke Signals", "Set in Stone", "Breathe"],
         against="Catch a Fire — how far the production travelled in forty years"),

    # ---------------- STORYTELLERS (4)
    dict(ch="storytellers", artist="Jason Isbell", album="Southeastern", year=2013,
         why="The record that made the case for 2013 as a line. A band playing quietly, and "
             "writing that would work with no band at all.",
         listen="the drummer — he plays almost nothing and it's still the best part",
         tracks=["Cover Me Up", "Elephant", "Traveling Alone"],
         against="'Pay No Rent' — two ways to break a heart with a verse"),
    dict(ch="storytellers", artist="Sturgill Simpson", album="Metamodern Sounds in Country Music",
         year=2014,
         why="Country that knows it's weird. If the psychedelic parts put you off, that's "
             "information about your taste, not the record's quality.",
         listen="the reverb on the vocal — it's a 70s country record that fell through a hole",
         tracks=["Turtles All the Way Down", "Living the Dream", "Just Let Go"],
         against="nothing you own sounds like this. That's why it's here"),
    dict(ch="storytellers", artist="John Moreland", album="High on Tulsa Heat", year=2015,
         why="Bare, slow, and completely unglamorous. The closest thing to Townes with a "
             "full band behind him.",
         listen="the songs are long on purpose — he refuses to arrive early",
         tracks=["Cherokee", "You Don't Care for Me Enough to Cry", "Hang Me in the Tulsa County Stars"],
         against="Townes — what thirty years of better recording does, and doesn't, fix"),
    dict(ch="storytellers", artist="Colter Wall", album="Songs of the Plains", year=2018,
         why="He was one of your experiments once. Give him an hour instead of a shuffle and "
             "see if the baritone is a gimmick or a voice.",
         listen="how old the phrasing is — this is a 1950s delivery on a 2018 record",
         tracks=["Songs of the Plains", "Plain to See Plainsman", "Wild Bill Hickok"],
         against="'I Never Lie' — the same low register, much more room"),

    # ---------------- HIGH LONESOME (5)
    dict(ch="high_lonesome", artist="Billy Strings", album="Home", year=2019,
         why="The best bluegrass record of its decade, by someone who grew up on metal. Loud, "
             "fast, and completely unpretentious.",
         listen="how the band teleports — that's not a tempo change, that's telepathy",
         tracks=["Taking Water", "Away from the Mire", "Long Forgotten Dream"],
         against="'Mountain Music' — same speed, forty years apart"),
    dict(ch="high_lonesome", artist="The Steeldrivers", album="The Steeldrivers", year=2008,
         why="Bluegrass with a rock singer. Chris Stapleton before anyone knew his name, and "
             "the reason your Backroads playlist exists.",
         listen="the vocal is mixed like a rock record — pushed forward, dry, no reverb",
         tracks=["If It Hadn't Been for Love", "Blue Side of the Mountain", "Drinkin' Dark Whiskey"],
         against="'Whitehouse Road' — this is what that song wishes it was"),
    dict(ch="high_lonesome", artist="Watchhouse", album="Blindfaller", year=2016,
         why="The quiet end of the same tradition. Two voices and a mandolin, and it still "
             "fills the room.",
         listen="the harmonies move in parallel, never doubling — that's the whole sound",
         tracks=["Wildfire", "Hey Stranger", "Picking Up Pieces"],
         against="'Hummingbird' — closeness in the recording, not in the arrangement"),
    dict(ch="high_lonesome", artist="Alison Krauss & Union Station", album="Paper Airplane", year=2011,
         why="The most technically perfect band in the genre, and the least showy about it. "
             "This is the reference recording for your ears.",
         listen="pitch — nothing is ever slightly off, in a way you can learn to hear",
         tracks=["Paper Airplane", "Dust Bowl Children", "Lay My Burden Down"],
         against="anything recorded badly — you'll hear the difference in ten seconds"),
    dict(ch="high_lonesome", artist="Old Crow Medicine Show", album="O.C.M.S.", year=2004,
         why="The one that got a generation into this music. Ragged, fast, and more fun than "
             "the rest of the month.",
         listen="the fiddle and the banjo trade the melody like a conversation",
         tracks=["Wagon Wheel", "Tell It to Me", "Take 'Em Away"],
         against="'Wagon Wheel' as you know it — hear the original arrangement once"),

    # ---------------- RED DIRT DEEP (4)
    dict(ch="red_dirt", artist="Cross Canadian Ragweed", album="Garage", year=2005,
         why="The band that made red dirt loud. If your canon is Turnpike, this is where the "
             "guitar solos came from.",
         listen="the guitars are mixed like a rock record — that was the scandal",
         tracks=["Fightin' For", "Alabama"],
         against="'The Housefire' — same impulse, more distortion"),
    dict(ch="red_dirt", artist="Randy Rogers Band", album="Rollercoaster", year=2004,
         why="Dancehall country with a bar band's discipline. The most workmanlike record in "
             "the genre and the most instructive.",
         listen="the pedal steel never solos — it just answers, every time",
         tracks=["Tonight's Not the Night (For Goodbye)", "Somebody Take Me Home", "Down & Out"],
         against="Flatland Cavalry — who does the same job with fewer notes"),
    dict(ch="red_dirt", artist="Stoney LaRue", album="The Red Dirt Album", year=2005,
         why="Literally named after the genre. A voice that sounds like it's been outside, "
             "and a band that never rushes.",
         listen="the tempos are all slower than you expect — that's confidence",
         tracks=["Oklahoma Breakdown", "Downtown", "One Chord Song"],
         against="'Pay No Rent' — compare the restraint"),
    dict(ch="red_dirt", artist="Josh Abbott Band", album="She's Like Texas", year=2010,
         why="The polished end of the scene, and the one that got closest to radio without "
             "losing the band. Useful as a limit case.",
         listen="how much shine is on it — this is where the genre started smoothing out",
         tracks=["She's Like Texas", "Taste", "Road Trippin'"],
         against="'Chattahoochee' — polish that worked, polish that didn't"),

    # ---------------- NEON (4)
    dict(ch="neon", artist="Alan Jackson", album="A Lot About Livin'", year=1992,
         why="The peak of the era you keep returning to. Every song could be a single, and "
             "the band is live in the room.",
         listen="the fiddle is a second voice — it finishes his sentences",
         tracks=["Chattahoochee", "Midnight in Montgomery", "She's Got the Rhythm (And I Got the Blues)"],
         against="'Drive' — the same man, twenty years apart, same band posture"),
    dict(ch="neon", artist="George Strait", album="Chill of an Early Fall", year=1991,
         why="The most efficient singer in country music. Nothing wasted, nothing rushed, "
             "nothing explained twice.",
         listen="he never oversings a line — the restraint is the technique",
         tracks=["If I Know Me", "Chill of an Early Fall", "You Know Me Better Than That"],
         against="'Blue Clear Sky' — how little he changes across five years"),
    dict(ch="neon", artist="Brooks & Dunn", album="Brand New Man", year=1991,
         why="The other half of 1991. Big drums, big harmonies, and the beginning of the sound "
             "that eventually became the thing you hate.",
         listen="the harmonies are the hook — the melody is in two voices, not one",
         tracks=["Brand New Man", "Neon Moon", "My Next Broken Heart"],
         against="'Neon Moon' vs. modern country — hear where the drum sound went wrong"),
    dict(ch="neon", artist="Brad Paisley", album="Time Well Wasted", year=2005,
         why="The last great neon-era guitar record. He's a player first, which is why it "
             "still holds up when the jokes don't.",
         listen="the Telecaster — every solo is a melody you could sing back",
         tracks=["Alcohol", "When I Get Where I'm Going", "She's Everything"],
         against="'Mud on the Tires' — the same guitarist, better songs"),

    # ---------------- MODERN (5)
    dict(ch="modern", artist="Charley Crockett", album="The Valley", year=2019,
         why="A modern record with a vinyl-era mix. Proof that 'modern' is a production "
             "decision, not a year.",
         listen="the reverb is on the room, not the vocal — that's a 60s choice",
         tracks=["The Valley", "Borrego"],
         against="'The Gambler' — how close the sonics are, sixty years on"),
    dict(ch="modern", artist="Vincent Neil Emerson", album="Vincent Neil Emerson", year=2021,
         why="Texas writing with a band that knows when to stop. He was on your experiment "
             "list; this is the fair trial.",
         listen="the guitar tone is dry and small — deliberately un-modern",
         tracks=["Learnin' to Drown", "Willie Nelson's Wall"],
         against="Townes — the lineage is direct and unembarrassed"),
    dict(ch="modern", artist="Sierra Ferrell", album="Trail of Flowers", year=2024,
         why="You skipped every Sierra Ferrell play you ever made. This is a controlled test of "
             "whether that was the songs or the shuffle.",
         listen="the arrangements change genre mid-song and never lose the thread",
         tracks=["American Dreaming", "Dollar Bill Bar", "Fox Hunt"],
         against="your own skip rate on her — does an album change it"),
    dict(ch="modern", artist="Charles Wesley Godwin", album="How the Mighty Fall", year=2021,
         why="Appalachian, band-first, and completely unbothered by Nashville. The best argument "
             "for post-2013 country that exists.",
         listen="the fiddle and the electric guitar share the same riff — that's the arrangement",
         tracks=["Hardwood Floors", "Blood Feud", "Jesse"],
         against="'Long Hot Summer Day' — same wide-open feel, different mountains"),
    dict(ch="modern", artist="Wyatt Flores", album="Welcome to the Plains", year=2024,
         why="The newest thing here. Young, loud, and one album deep, which is exactly why it "
             "belongs in a year about testing instead of collecting.",
         listen="how much of it is posture and how much is playing — decide for yourself",
         tracks=["Little Town", "Milwaukee"],
         against="Cross Canadian Ragweed — the lineage he's standing on"),

    # ---------------- WIDE WORLD (4)
    dict(ch="wide_world", artist="Ali Farka Touré & Ry Cooder", album="Talking Timbuktu", year=1994,
         why="Two guitar traditions meeting as equals. No lyrics needed to hear who's answering "
             "whom.",
         listen="the two guitars trade phrases like a fiddle and a vocal do in your music",
         tracks=["Soukora", "Ai Du", "Diaraby"],
         against="Booker T. & the M.G.'s — same idea, different continent"),
    dict(ch="wide_world", artist="Buena Vista Social Club", album="Buena Vista Social Club", year=1997,
         why="The most welcoming record on this list. Old men playing old songs, recorded in one "
             "room, and it sold millions.",
         listen="the piano — it's the rhythm section and the melody at the same time",
         tracks=["Chan Chan", "Dos Gardenias", "El Cuarto de Tula"],
         against="'Sleepwalk' — the same 'this is for the room' feeling"),
    dict(ch="wide_world", artist="Tinariwen", album="Aman Iman", year=2007,
         why="Desert blues from Mali, made by people who learned guitar from cassettes. Closer "
             "to your music than the label suggests.",
         listen="the groove never resolves — it just keeps going, like the landscape",
         tracks=["Cler Achel", "Mano Dayak"],
         against="'Mountain Music' — the same hypnotic repeat, different continent"),
    dict(ch="wide_world", artist="Khruangbin", album="Con Todo El Mundo", year=2018,
         why="Already in your Focus playlist, so this month ends with something you chose. Now "
             "listen to the whole record instead of the tracks.",
         listen="the bass is the melody — the guitar is the texture",
         tracks=["Maria También", "Friday Morning", "August 10"],
         against="'August 10' as a single vs. in sequence — what the album adds"),

    # ---------------- INSTRUMENTAL (4)
    dict(ch="instrumental", artist="Bill Frisell", album="Good Dog, Happy Man", year=1999,
         why="Americana with no words. Steel guitar, drums, and a guitarist who plays like he's "
             "thinking out loud.",
         listen="nothing is in a hurry, and nothing is boring — that's a hard balance",
         tracks=["Good Dog, Happy Man", "Rain, Rain", "Shenandoah"],
         against="'Shenandoah' — a song you know with no singer in the way"),
    dict(ch="instrumental", artist="Booker T. & the M.G.'s", album="Green Onions", year=1962,
         why="The tightest rhythm section in American music, recorded before anyone called it "
             "that. Four players, no vocals, no filler.",
         listen="the organ holds one note for a whole verse — restraint as a riff",
         tracks=["Green Onions", "Mo' Onions", "Behave Yourself"],
         against="'Jessica' — two instrumentals that made it to radio"),
    dict(ch="instrumental", artist="Rodrigo y Gabriela", album="Rodrigo y Gabriela", year=2006,
         why="Two acoustic guitars doing what a metal band does. Loud, fast, and completely "
             "acoustic — the bridge between your two tastes.",
         listen="the strumming hand is the drum kit — she's playing percussion on the strings",
         tracks=["Tamacun", "Diablo Rojo", "Stairway to Heaven"],
         against="'Classical Gas' — fast acoustic playing, thirty years apart"),
    dict(ch="instrumental", artist="Miles Davis", album="Kind of Blue", year=1959,
         why="The default answer for a reason. If you only ever listen to one jazz record, this "
             "is the one that teaches you how improvisation works.",
         listen="the solos are built from the melody, not from scales — listen for the tune "
                "hiding inside them",
         tracks=["So What", "Blue in Green", "All Blues"],
         against="'Albatross' — the same slow, patient, modal thing"),

    # ---------------- CHURCH (5)
    dict(ch="church", artist="Alan Jackson", album="Precious Memories", year=2006,
         why="Sixteen plays in your history — you already like this without admitting it. Hymns "
             "with a country band, recorded plainly.",
         listen="the band is playing in a church, not a stadium — everything is close",
         tracks=["Blessed Assurance", "The Old Rugged Cross", "How Great Thou Art"],
         against="'Drive' — the same voice doing a different job"),
    dict(ch="church", artist="Johnny Cash", album="My Mother's Hymn Book", year=2004,
         why="A dying man singing his mother's songs with one guitar. The least produced record "
             "in this whole year.",
         listen="his voice breaks and he leaves it in — nothing is fixed",
         tracks=["Where We'll Never Grow Old", "I Shall Not Be Moved", "Just as I Am"],
         against="anything you've heard in church — the same words, no arrangement"),
    dict(ch="church", artist="The Blind Boys of Alabama", album="Spirit of the Century", year=2001,
         why="Gospel that swings. This is the missing link between the hymns and the soul music "
             "you like without knowing why.",
         listen="the lead vocal answers the group — call and response is the whole structure",
         tracks=["Jesus Gonna Be Here", "Amazing Grace"],
         against="'Amazing Grace' as you know it — hear it to a groove"),
    dict(ch="church", artist="Mahalia Jackson", album="Gospels, Spirituals & Hymns", year=1991,
         why="The voice that made gospel a concert form. Everything after this is a response to "
             "her.",
         listen="she changes register to change the meaning, not the volume",
         tracks=["Trouble of the World", "How I Got Over", "Move On Up a Little Higher"],
         against="the congregational sound you sing at church — solo voice vs. room"),
    dict(ch="church", artist="Sandra McCracken", album="Psalms", year=2015,
         why="Modern hymn writing that takes the text seriously. The one record here that's "
             "actually usable in your own Sunday listening.",
         listen="plain arrangements on purpose — the words are the production",
         tracks=["Thy Mercy, My God"],
         against="a worship set you've sung — what's different when nobody's leading"),

    # ---------------- AUDIT (2) — no albums, handled below
]

# ---------------------------------------------------------------- adjacency
# Thursday: one artist you probably haven't played, from the same family.
ADJACENT = {
    "prelude": [("Evan Felker", "Diamonds & Gasoline", "the voice, without the band behind it"),
                ("American Aquarium", "Wolves", "red dirt with more anger")],
    "ancestors": [("Blaze Foley", "Clay Pigeons", "the fourth Texas songwriter, the least famous"),
                  ("Lucinda Williams", "Essence", "the same scene, a different room")],
    "saltwater": [("Xavier Rudd", "Follow the Sun", "one man doing what a band does"),
                  ("The Beautiful Girls", "La Mar (The Ocean)", "Australian version of the same warmth")],
    "island": [("Groundation", "Hebron", "reggae played like jazz"),
               ("Protoje", "Who Knows", "modern roots, still a band")],
    "storytellers": [("Lucinda Williams", "Righteously", "the writer's writer"),
                     ("Slaid Cleaves", "Broke Down", "the same craft, no reputation")],
    "high_lonesome": [("Sarah Jarosz", "Build Me Up from Bones", "the new generation, same tradition"),
                      ("The Infamous Stringdusters", "Fork in the Road", "bluegrass that dances")],
    "red_dirt": [("Jason Boland & the Stragglers", "Pearl Snaps", "the other pillar of the scene"),
                 ("Wade Bowen", "God Bless This Town", "the one that stayed regional")],
    "neon": [("Dwight Yoakam", "Guitars, Cadillacs", "the Bakersfield edge of the same era"),
             ("Sammy Kershaw", "She Don't Know She's Beautiful", "the era's softest spot")],
    "modern": [("Bella White", "Among Other Things", "the newest writing in the old form"),
               ("Nick Shoulders", "Rather Low", "modern, and refusing the polish")],
    "wide_world": [("Bombino", "Nomad", "desert guitar, one generation later"),
                   ("Souad Massi", "Deb", "the same tradition with a woman's voice")],
    "instrumental": [("William Tyler", "Highway Anxiety", "American guitar, no words"),
                     ("Hiroshi Yoshimura", "Green", "ambient that actually has shape")],
    "church": [("Andrew Peterson", "The Reckoning", "hymn writing that's still happening"),
               ("The Fairfield Four", "Standing in the Safety Zone", "gospel with no instruments")],
    "audit": [("anything you kept this year", "the twelve keepers", "your own list, not mine")],
}

# ---------------------------------------------------------------- shapes

# A few comparisons need the referent and the question kept apart, or the
# generated sentence reads as two em-dashes colliding.
OVERRIDES = {
    ("Turnpike Troubadours", "A Long Way from Your Heart"): (
        "'Pay No Rent'", "you've played it eighty times — that's the bar everything else clears"),
    ("Townes Van Zandt", "Townes Van Zandt"): (
        "Turnpike's 'The Bird Hunters'", "the same trick with a band behind it — how much does the band add"),
    ("Jerry Jeff Walker", "Viva Terlingua"): (
        "Turnpike's live record", "how much of the room survived the production"),
    ("Sublime", "40oz. to Freedom"): (
        "Stick Figure", "same audience, fifteen years apart"),
    ("Sturgill Simpson", "Metamodern Sounds in Country Music"): (
        "'Chattahoochee'", "one is a story, one is an experiment — note which one you want to replay"),
    ("Alison Krauss & Union Station", "Paper Airplane"): (
        "a badly recorded album you own", "you'll hear the gap in ten seconds"),
    ("Randy Rogers Band", "Rollercoaster"): (
        "Flatland Cavalry", "who does the same job with fewer notes"),
    ("Wyatt Flores", "Welcome to the Plains"): (
        "Cross Canadian Ragweed", "the lineage he's standing on"),
    ("Sierra Ferrell", "Trail of Flowers"): (
        "your own record with her", "you skipped every play she ever had — does a full album change that"),
    ("Ali Farka Touré & Ry Cooder", "Talking Timbuktu"): (
        "Booker T. & the M.G.'s", "same idea, different continent"),
    ("Khruangbin", "Con Todo El Mundo"): (
        "'August 10' as a single", "hear it in sequence — what the album adds"),
    ("Old Crow Medicine Show", "O.C.M.S."): (
        "'Wagon Wheel' the way you know it", "hear the original arrangement once"),
    ("Brooks & Dunn", "Brand New Man"): (
        "'Neon Moon' next to a modern country ballad", "hear where the drum sound went wrong"),
    ("Johnny Cash", "My Mother's Hymn Book"): (
        "a hymn as you've heard it in church", "the same words with no arrangement at all"),
    ("Mahalia Jackson", "Gospels, Spirituals & Hymns"): (
        "the congregational sound you sing on Sunday", "solo voice against a room full of them"),
    ("Sandra McCracken", "Psalms"): (
        "a worship set you've sung", "what's different when nobody is leading"),
    ("Vincent Neil Emerson", "Vincent Neil Emerson"): (
        "Townes' 'I'll Be Here in the Morning'", "the lineage is direct and unembarrassed"),
    ("John Moreland", "High on Tulsa Heat"): (
        "Townes' 'Waitin' Around to Die'", "what thirty years of better recording does, and doesn't, fix"),
}


def split_against(a):
    key = (a["artist"], a["album"])
    if key in OVERRIDES:
        return OVERRIDES[key]
    if " — " in a["against"]:
        ref, note = a["against"].split(" — ", 1)
        return ref, note
    return a["against"], "decide which one you'd put on again"


def week_days(alb, chapter_name):
    """Seven day templates for an album week."""
    t = alb["tracks"]
    first = t[0]
    adj = ADJACENT[alb["ch"]][0]
    ref = split_against(alb)[0]
    # don't ask him to compare a track with itself
    cmp_first = t[1] if (len(t) > 1 and first.lower() in ref.lower()) else first
    return [
        dict(kind="Album", title=f"Side one — {alb['album']}",
             body=f"Play the first side of {alb['artist']}'s {alb['album']} ({alb['year']}) in "
                  f"order, no shuffle, no skipping. Twenty minutes maximum.",
             listen=alb["listen"], mins=22),
        dict(kind="Track", title=f"Three listens — “{first}”",
             body=(f"Repeat “{first}” three times. First for the melody, second for the players, "
                   f"third for the mix. Then say out loud what you heard on the third pass that "
                   f"you missed on the first." if alb["ch"] == "instrumental" else
                   f"Repeat “{first}” three times. First for the story, second for the band, "
                   f"third for the mix. Then say out loud what you heard on the third pass that "
                   f"you missed on the first."),
             listen=alb["listen"], mins=15),
        dict(kind="Test", title=f"The comparison — {split_against(alb)[0]}",
             body=f"Play “{cmp_first}”, then {ref}. {split_against(alb)[1].capitalize()}. "
                  f"Name one thing each does better — if you can't name anything, the new album "
                  f"isn't doing its job.",
             listen="judgement, not preference", mins=12),
        dict(kind="New", title=f"One new artist — {adj[0]}",
             body=f"“{adj[1]}” — {adj[2]}. One track, no commitment. If it gets you, put it in "
                  f"09 Intake; if not, leave it and move on.",
             listen="whether it earns a second play", mins=6),
        dict(kind="Decide", title="Keep or cut",
             body=f"Decide what you're keeping from {alb['album']}: zero to three songs. Zero is "
                  f"a real answer and often the right one. Write the names down so the count is "
                  f"real.",
             listen="your own honesty — the year only works if this is true", mins=5),
        dict(kind="Long", title=f"Front to back — {alb['album']}",
             body="The whole record, one sitting, phone face down, in order. This is the only "
                  "listen that counts as the album; everything else this week was preparation.",
             listen=alb["listen"], mins=45),
        dict(kind="Line", title="One line",
             body="Write one sentence about what this week did to your ear. Not a review. "
                  "Something you'd only know after hearing it, like: *the fiddle was answering "
                  "him the whole time*.",
             listen="what you'd tell a friend in ten seconds", mins=3),
    ]


def audit_days(n, chapter_name):
    if n == 0:
        return [dict(kind="Audit", title="Re-listen: your best find of the year",
                     body="Go back to the album that produced the most keepers. Play it front to "
                          "back. Notice how much more of it you hear now than in January.",
                     listen="how your ear changed", mins=45),
                dict(kind="Audit", title="Count what stuck",
                     body="Total the keepers you recorded this year. The number is the honest "
                          "score — not albums heard, songs kept.",
                     listen="the actual count", mins=10),
                dict(kind="Audit", title="Name eight artists",
                     body="From memory, no looking: eight artists you now know well enough to "
                          "place by ear. If you can't, the year was exposure, not ownership.",
                     listen="your recall, not your playlists", mins=10),
                dict(kind="Audit", title="The one that got away",
                     body="Pick an album you cut that maybe deserved another hour. Give it "
                          "twenty minutes now that you're different.",
                     listen="whether you were wrong", mins=20),
                dict(kind="Audit", title="Write the year's law",
                     body="One sentence that will still be true in 2030. Something like: *I like "
                          "bands, not solo voices, in every genre.*",
                     listen="what the data couldn't tell you", mins=10),
                dict(kind="Audit", title="Rebuild the canon",
                     body="Take your best 30 keepers and build one playlist. Archive the rest. "
                          "This is what the year was for.",
                     listen="whether it holds together as a record", mins=30),
                dict(kind="Audit", title="Close it out",
                     body="Write the last line. Then stop — the next year starts when you decide "
                          "it does, not when a calendar says so.",
                     listen="nothing. You're done.", mins=5)]
    return [dict(kind="Audit", title=f"Re-listen: {a['artist']} — {a['album']}",
                 body="One of your keepers from the back half of the year. Play it again and see "
                      "if it still earns its place.",
                 listen="whether it survived familiarity", mins=40)
            for a in [dict(artist="your best Q3 find", album="as a whole record"),
                      dict(artist="your best Q4 find", album="as a whole record")]][n:n+1]


# ---------------------------------------------------------------- build
def main():
    days = []
    # setup week: 6 days before Day 1
    setup = [
        ("Build 02 School", "Take the 22 songs you already know plus the 8 experiments and build "
                            "the playlist. Nothing over 90 minutes."),
        ("Empty 09 Intake", "It should be empty today. Everything you keep this year enters here "
                            "first, then gets promoted."),
        ("Screenshot the baseline", "Your playlist sidebar, today. In twelve months you'll want "
                                    "the before picture."),
        ("Set the window", "School is 8–3. Decide now which of those hours are Focus and which "
                           "are albums, so you're not deciding at 9am."),
        ("Clear the autoplay", "Enhance off, Autoplay off, Smart Shuffle off. The plan doesn't "
                               "work if the app is choosing for you."),
        ("Put a notebook in the room", "Paper, on the desk. The one-line habit is the whole "
                                       "mechanism and it dies in a text file."),
    ]
    for i, (t, b) in enumerate(setup):
        d = START - timedelta(days=6 - i)
        days.append(dict(date=d.isoformat(), n=0, week=0, chapter="Setup", kind="Setup",
                         title=t, body=b, listen="", mins=15))

    # weeks
    week_index = {}
    for i in range(DAYS):
        d = START + timedelta(days=i)
        if d.weekday() == 0:
            week_index[d] = len(week_index) + 1
        days.append(dict(date=d.isoformat(), n=i + 1, week=week_index[max(k for k in week_index if k <= d)],
                         _d=d))

    # assign chapters + albums to weeks
    mondays = sorted(week_index)
    album_by_week = {}
    ai = 0
    audit_weeks = []
    for wi, mon in enumerate(mondays, start=1):
        key = "prelude" if mon.year == 2026 else {
            1: "ancestors", 2: "saltwater", 3: "island", 4: "storytellers",
            5: "high_lonesome", 6: "red_dirt", 7: "neon", 8: "modern",
            9: "wide_world", 10: "instrumental", 11: "church", 12: "audit",
        }[mon.month]
        if key == "audit":
            audit_weeks.append(wi)
        else:
            album_by_week[wi] = ALBUMS[ai]
            ai += 1
    assert ai == len(ALBUMS), f"used {ai} of {len(ALBUMS)} albums"

    out = []
    for day in days:
        if day["n"] == 0:
            out.append({k: v for k, v in day.items() if k != "_d"})
            continue
        d, wi = day["_d"], day["week"]
        mon = max(k for k in mondays if k <= d)
        key = "prelude" if mon.year == 2026 else {
            1: "ancestors", 2: "saltwater", 3: "island", 4: "storytellers",
            5: "high_lonesome", 6: "red_dirt", 7: "neon", 8: "modern",
            9: "wide_world", 10: "instrumental", 11: "church", 12: "audit",
        }[mon.month]
        ch = CHAPTERS[key]
        alb = album_by_week.get(wi)
        if alb:
            tpl = week_days(alb, ch["name"])[d.weekday()]
            albj = dict(artist=alb["artist"], album=alb["album"], year=alb["year"],
                        tracks=alb["tracks"], why=alb["why"])
        else:
            tpl = audit_days(audit_weeks.index(wi), ch["name"])[d.weekday()]
            albj = None
        out.append(dict(date=d.isoformat(), n=day["n"], week=wi, weekday=d.strftime("%a"),
                        chapter=ch["name"], thesis=ch["thesis"] if d.weekday() == 0 else "",
                        **tpl, album=albj))

    Path("src/data").mkdir(parents=True, exist_ok=True)
    Path("public").mkdir(parents=True, exist_ok=True)
    blob = json.dumps(out, indent=1, ensure_ascii=False)
    Path("src/data/year-plan.json").write_text(blob)
    # minified copy for the browser — cached separately from the page
    Path("public/plan.json").write_text(json.dumps(out, separators=(",", ":"), ensure_ascii=False))

    # markdown master list
    lines = ["# The Listening Year", "",
             f"{len([x for x in out if x['n']])} days · {len(mondays)} weeks · "
             f"{len(ALBUMS)} albums", ""]
    cur_ch = None
    for x in out:
        if x["chapter"] != cur_ch:
            cur_ch = x["chapter"]
            lines += ["", f"## {cur_ch}", ""]
        alb = x.get("album")
        head = f"**{x['date']} · {x['kind']}** — {x['title']}"
        lines.append(head)
        lines.append(x["body"])
        if alb:
            lines.append(f"*{alb['artist']} — {alb['album']} ({alb['year']})*")
        lines.append("")
    Path("src/data/year-plan.md").write_text("\n".join(lines))
    Path("public/plan.md").write_text("\n".join(lines))
    print(f"days={len(out)} weeks={len(mondays)} albums={len(ALBUMS)} audit_weeks={audit_weeks}")


if __name__ == "__main__":
    main()
