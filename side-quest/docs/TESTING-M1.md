# Milestone 1: test on a phone

Use the Vercel URL (HTTPS is needed for location). Two phones, or one phone
plus a friend. "Phone A" is the host, "Phone B" the friend.

## Sign-in and invites (SQ-2)
1. Phone A: open the site. You land on Sign in. Enter your email, tap
   **Email me a link**.
2. Open the email. Either tap the link, or type the code on the screen. Both
   should sign you in.
3. You land on **Who's playing?** Add your name and a photo, tap **Let's go**.
4. People tab: tap **Invite someone**. The share sheet opens. Text the link to
   Phone B.
5. Phone B: tap the link in Messages. You see "<A> invited you". Tap **Sign in
   to join**, sign in with the email code, set your name.
6. Back on the invite, tap **Join <A>**. You land on People with "You're
   connected" and see A. Phone A: People shows B after a refresh.

## New quest (SQ-3) and pin (SQ-4)
7. Phone A: Quests tab, **New quest**. Pick Favor, tap the **Dry cleaning**
   preset: title, type (shirt) and size fill in.
8. Search a place: suggestions appear as you type; pick one and the pin drops
   there. Then press and hold somewhere else on the map: the pin moves and the
   place name reads "Dropped pin". Rename it.
9. Pick 2 hearts, tick B, tap **Send quest**.
10. Try sending without a pin on a Favor: you're asked to drop one. Solo
    quests don't need one.

## Quest map and share (SQ-5)
11. Phone A lands on the quest: map with the pin, the mission card, Who's in
    (you as Host, B as Invited). Tap **Share quest** and send the link to B.
12. Phone B: open the link. It goes straight to the quest (already a member).
    Tap **Show distance** and allow location: the distance appears under the
    pin. Tap **Directions**: Google Maps opens.
13. Phone B: deny location (Settings) and reload: the card says "Turn on
    location to see how far away this is."
14. Send a quest link to someone new (Phone C or another email): after
    sign-in they join the quest and show up on Phone A within 15 seconds,
    without a manual refresh.
15. Privacy check: a signed-in person who was never invited opens
    `/q/<id>` and gets "not found".
