# Side Quest v1 spec

## Concept
Side Quest (working title) gets you doing things for the people around you, and the score you build with them shows it. It works for couples, friends and solo players, as a mobile-first web app that opens from a text message.

| Kind | What it is | Examples |
| --- | --- | --- |
| Favor | Do something for someone | Bring me an iced Americano, pick up my dry cleaning |
| Together | Do something with one or more people | Board game night, assemble furniture, weekly workout |
| Solo | Set yourself a quest | Morning run, an errand you keep putting off |

V1 succeeds if people complete quests for others every week, relationship levels move for more than one person, and a quest can be created and sent in under 60 seconds.

## Scope
| Area | In v1 | Later |
| --- | --- | --- |
| Identity | Sign-in, name, photo, friend invites | Contact import, public profiles |
| Quests | Favor, Together, Solo | Multi-stop, open quests anyone can claim |
| Recurring | Daily, weekly, monthly | Custom schedules, streak bonuses |
| Map | Styled Google Map, place search, pins, distance, directions link | Arrival detection, live location |
| Progress | XP, personal level, relationship level 1 to 5 | Badges, group levels |
| Redemption | None | Spending XP and hearts |
| Alerts | Share sheet text, in-app refresh | Push notifications |

## Flows
1. Create: pick a kind, add details and a pin, choose people, size, hearts and repeat.
2. Send: share one quest link to a person or group chat.
3. Accept: each person accepts or passes. Passing has no penalty.
4. Complete: Favor, the doer taps Mark done. Together, the host checks off who showed up.
5. Reward: the host confirms. XP and hearts land for everyone who took part.

Solo quests skip sending and confirming: mark done and the XP lands.

Favor member status: invited, accepted, done, rewarded. Also passed. The host can send "done" back to "accepted" (Not quite), and can cancel any quest that is not rewarded. Together quests skip "done".

Recurring quests create the next round when the current one closes or its date passes. Each round has its own attendance and rewards.

## Levels and XP
XP raises your own level. Hearts raise your relationship level with a specific person.

| Size | XP |
| --- | --- |
| Quick | 10 |
| Standard | 25 |
| Big | 50 |
| Epic | 100 |

| Level | Relationship name | Hearts together | Personal XP |
| --- | --- | --- | --- |
| 1 | New ally | 0 | 0 |
| 2 | Buddy | 5 | 100 |
| 3 | Crew | 15 | 300 |
| 4 | Ride or die | 30 | 600 |
| 5 | Legend | 60 | 1,000 |

- Relationship levels stop at 5. Personal level has no cap: level n needs 50 * n * (n - 1) total XP.
- The host sets 1 to 3 hearts per quest.
- One level is shared by both people. Quests in either direction count.
- Favor: each doer earns XP, and gains the quest's hearts with the host.
- Together: everyone who showed up, host included, earns XP. Every pair among them gains the quest's hearts.
- A pair gains at most 6 hearts a day.
- Solo: XP only, no hearts, at most 50 solo XP a day (anything above is not awarded).
- Levels never drop.
- A "day" is the calendar day in America/New_York for v1.

## Screens
Bottom bar: Quests, People, Profile.

| Screen | Contents | Primary action |
| --- | --- | --- |
| New quest | Kind, title, presets, pin, people, size, hearts, repeat | Send quest |
| Quest map | Pin, distance, quest card, who is in | Accept, then Mark done |
| Quest board | Invites, active, recurring, completed | New quest |
| People | Everyone you quest with: avatar, name, level name, 5 heart meter, hearts to next level | Open a person |
| Profile | Avatar, level, XP bar, XP to next level, recent XP | View history |
| Reward | XP gained, hearts, any level-up | Confirm quest |

A person's page shows the shared level, progress to the next, quests done together and "New quest for them".

### New quest form
- Favor presets: Flowers, Coffee, Dessert, Pick me up, Groceries, Dry cleaning.
- Together presets: Dinner, Date night, Board game night, Walk, Workout, Build furniture.
- Types: Errand, Fitness, Ride, Laundry, Food, Social, Gift, Home.
- People: one or many, or an invite link for someone new.
- Presets fill in title, type and size.
- Repeat: never, daily, weekly, monthly. Date and time optional unless it repeats.

### Copy
| Moment | Copy |
| --- | --- |
| Form subtitle | Write the mission, drop a pin, and share it. |
| Group invite | Jess invited you and 3 others: Board game night |
| Pass button | Can't make it |
| Reward line | +50 XP, +2 hearts with Jess |
| Level up | Relationship up. You and Jess are Ride or die. |
| Empty People | No one here yet. Invite someone to your first quest. |
| Location off | Turn on location to see how far away this is. |

## Visual direction
Game HUD over a soft city map. Dark navy panels, hot pink accents, tall condensed caps, square corners. Colors are estimates from the reference screenshots.

| Element | Spec |
| --- | --- |
| Panel | Navy #1F2344, 95% opacity over the map |
| Accent | Pink #E87AAE: hearts, tags, selection, card top border |
| Map | Lavender blue blocks, pale streets, muted green parks, no business labels |
| Headlines | Barlow Condensed, bold, uppercase |
| Body | Figtree |
| Pin | Navy teardrop, pink type icon, heart badge, white progress ring, distance below |
| Motion | Card slides in, pin pulses, hearts pop one at a time |

## Tech
| Layer | Choice | Note |
| --- | --- | --- |
| App | Next.js, TypeScript, Tailwind, Vercel | HTTPS required for browser location |
| Sign-in | Supabase Auth, Google or email link | Start with email link |
| Data and photos | Supabase | |
| Map | Google Maps JavaScript API, cloud-based styling, custom pins | Needs a map ID, API key, billing account |
| Search | Google Places Autocomplete | Session tokens, minimal fields |
| Distance | Browser location, straight line | Calculated on device, never stored |
| Updates | Refetch on focus and every 15 seconds | No realtime service |
| Directions | Link out to Google Maps | |

### Data model
| Table | Fields |
| --- | --- |
| users | id, name, photo_url |
| connections | user_a, user_b, status |
| quests | id, host_id, kind, title, details, type, size, hearts, lat, lng, place_label, series_id, starts_at, status |
| quest_members | quest_id, user_id, status, accepted_at, done_at |
| quest_series | id, host_id, repeat_rule, next_at, active |
| rewards | id, quest_id, user_id, other_user_id, xp, hearts, created_at |

Levels are calculated from `rewards`. An XP row has no other_user_id. A heart row names the pair, stored once per pair. Unique constraints must prevent double counting, including when other_user_id is empty.

### Access
- Only the host and invited people can see a quest and its pin.
- Relationship levels are visible only to the two people in them.
- Anyone can remove or block a connection.
- Reward writes happen on the server only.

## Build plan
### Milestone 1: Send and view
| Ticket | Description | Done when |
| --- | --- | --- |
| SQ-1 Project setup | Scaffold app, database, deploy, design tokens | A themed page is live |
| SQ-2 Sign-in and invites | Sign-in, profile, invite link | A friend joins from a link and is connected |
| SQ-3 New quest form | Kind, presets, size, hearts, multiple people | A quest saves with every invitee |
| SQ-4 Pin picker | Styled map, Places search, press-and-hold pin | Pin and label save with the quest |
| SQ-5 Quest map and share | Quest pin, card, member list, share sheet | Invitees see the quest on their phones |

### Milestone 2: Complete the loop
| Ticket | Description | Done when |
| --- | --- | --- |
| SQ-6 Member status | Accept, pass, mark done, attendance | Each person's status is correct |
| SQ-7 Rewards engine | XP, hearts, pair rules, daily caps | Totals are right and never double count |
| SQ-8 Quest board | Invites, active, completed | Any quest can be reopened |

### Milestone 3: Progression
| Ticket | Description | Done when |
| --- | --- | --- |
| SQ-9 People | List with levels 1 to 5, person page | Level and progress match rewards |
| SQ-10 Profile | Level, XP bar, recent XP | XP matches completed quests |
| SQ-11 Recurring quests | Repeat rules, next-round creation | A weekly workout creates one new round each week |

### Milestone 4: Game feel
| Ticket | Description | Done when |
| --- | --- | --- |
| SQ-12 Motion | Card slide, heart burst, level-up banner | Smooth, respects reduced motion |
| SQ-13 Edge states | Location denied, bad link, offline, empty screens | Each shows a clear next step |
| SQ-14 Home screen | App icon, web manifest | Opens full screen from home screen |

## Open questions (build the default until told otherwise)
- Shared or one-way relationship level? Default: shared.
- Can hosts change quest size? Default: yes, presets only prefill it.
- Final name? Default: Side Quest. Keep it in one config value so it is easy to change.
