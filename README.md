# **ColtMenu** - Red Dead Redemption 2 Mod Menu for Playstation 5 and Playstation 4

![Platform](https://img.shields.io/badge/PLATFORM-PS5%20%26%20PS4-6f42c1?style=for-the-badge)
![Game Version](https://img.shields.io/badge/GAME_VERSION-1.32-orange?style=for-the-badge)
![Format](https://img.shields.io/badge/FORMAT-ELF_PAYLOAD_%26_PRX_PLUGIN-5c2d91?style=for-the-badge)
![Latest GitHub release](https://img.shields.io/github/v/release/WaGi-Coding/ColtMenu-RDR2-Playstation_5_and_4-ModMenu?label=latest%20release&style=for-the-badge)
![GitHub release downloads](https://img.shields.io/github/downloads/WaGi-Coding/ColtMenu-RDR2-Playstation_5_and_4-ModMenu/total?label=downloads&style=for-the-badge)
![GitHub stars](https://img.shields.io/github/stars/WaGi-Coding/ColtMenu-RDR2-Playstation_5_and_4-ModMenu?style=social)


<p align="center">
  <a href="https://github.com/WaGi-Coding/ColtMenu-RDR2-Playstation_5_and_4-ModMenu/releases/"><img alt="Download" src="https://i.imgur.com/IMSXFnA.png"/></a>
</p>

<p align="center">
  <a href="https://wagi-coding.github.io/ColtMenu-RDR2-Playstation_5_and_4-ModMenu/interactive_menu/"><img alt="ColtMenu Interactive Preview" src="./preview_btn.jpeg" /></a>
</p>


**Red Dead Redemption 2** Story-Mode Mod-Menu for **PS5** as standalone loader payload or as nexHEN plugin & **PS4** as GoldHEN plugin.

Supports game version **1.32**: `CUSA08519` (EU) and `CUSA03041` (US).

<p align="center">
  <img alt="ColtMenu Preview" src="./ColtMenu_Hero.jpeg" />
</p>

https://github.com/user-attachments/assets/1cf0d14a-e608-4fe3-b35a-8e190ccd7887

## Installation

> [!IMPORTANT]
> **PS5 on firmware 14.xx: you need kstuff-ng v1.06 or newer**
>
> ColtMenu has to change RDR2's code while the game runs, and kstuff has to allow that. With some earlier 14.xx builds ColtMenu loads, but the menu doesn't open.
>
> 1. Restart the console.
> 2. Load **`kstuff-14xx.elf`** from the [latest kstuff-ng release by EchoStretch](https://github.com/EchoStretch/kstuff-ng/releases) **instead of** your current kstuff, not in addition to it. If you use autoload, replace the old file there.
> 3. Load ColtMenu as usual and start the game.
>
> Don't take `kstuff.elf` on 14.xx, that file is for 13.60 and below. If ColtMenu already works for you on 13.60 or below, keep the kstuff you have.

<details>
<summary><strong>PS5</strong></summary>
<br>

<blockquote>

<details>
<summary><strong>With Loader</strong></summary>

Just load the Payload `ColtMenu_Loader_v1.x.elf` in your Payload-Manager and start the Game.

</details>

<details>
<summary><strong>As Plugin</strong></summary>

1. Copy `ColtMenu.prx` to `/data/nexHEN/plugins/` on the PS5, for example via FTP.
2. Open **Settings → ★ nexHEN Toolbox → Plugins → Plugin Autoload**.
3. Select Red Dead Redemption 2 and enable `ColtMenu.prx`.
4. Start the game and open the menu with **R3 + D-Pad Right** (you can [change that](#hotkeys)).


</details>

</blockquote>

Tested on PS5 FW 13.60 (CUSA08519, v1.32).

</details>

<details>
<summary><strong>PS4</strong></summary>
<br>

<blockquote>

Use `ColtMenu_PS4.prx` (GoldHEN). Copy it to `/data/GoldHEN/plugins/`.

Add your game to `/data/GoldHEN/plugins.ini`

**EU Version:**
```ini
[CUSA08519]
/data/GoldHEN/plugins/ColtMenu_PS4.prx=true
```
or

**US Version:**
```ini
[CUSA03041]
/data/GoldHEN/plugins/ColtMenu_PS4.prx=true
```

Turn on the GoldHEN Plugin Loader and start the game. The PS4 Build is the same as the PS5 Build, only the SELF signing info differs.

</blockquote>

Tested on PS4 FW 12.00 (CUSA08519, v1.32)

</details>

---
<details>
<summary><strong>Controls</strong></summary>

| Input              | Action                                              |
| ------------------ | --------------------------------------------------- |
| R3 + D-Pad Right   | Open or close the menu. Other buttons: **Settings → Hotkeys → Open Menu** |
| D-Pad Up / Down    | Navigate                                            |
| D-Pad Left / Right | Change a value                                      |
| L1 / R1            | Previous / next page of a long list. Every page remembers the row you were on, a new one starts at the top |
| X                  | Select or apply. On an option you can choose with Left / Right it does what the row is for: sets the chosen hour, spawns the chosen model, and so on. Settings that count at once need no X |
| Circle             | Go back or close the menu                           |
| Square (hold)      | Add the highlighted row to **Favorites**, or take it out again. A bar at the bottom fills up while you hold. Objects, peds, wagons, models, items and speech lines go to [favorites of their own](#favorites-and-search-of-the-long-lists). |
| Square (tap)       | Remove: clothing, satchel items, flight points, saved positions and outfits (press twice), money on the **Amount** row. On a set: edit it |
| Triangle (hold)    | Give the highlighted row a hotkey, see [Hotkeys](#hotkeys) |
| Triangle (tap)     | Rename a saved position or outfit (opens the system keyboard) |
| L3                 | Search the menu, see [Search](#search)              |
| R3                 | On a favorite, a hotkey or a search result: show it on its own page of the menu. **Circle** brings you back |

The menu remembers the current page and selection when closed. The bottom of the menu always
shows the buttons and what they do on the highlighted row.
</details>

---

<details>
<summary><strong>Menu</strong></summary>
Main menu entries are listed in their in-game order. Toggles keep their state
until switched off; actions run once.

### Search

Press **L3** on any page, type a word and everything in the menu that fits is listed. The results
are the same rows as the originals: switch toggles, change options, open submenus and run actions
right there. Holding **Square** makes a result a favorite, holding **Triangle** gives it a hotkey.

- **R3** takes you to the row in the menu itself, **Circle** brings you back to the results.
- The best matches come first. Capitals, spaces and hyphens do not matter: `noclip` finds No-Clip, `godmode` finds God Mode.
- The page a row is on counts too: `horse god` finds the horse's God Mode. If several results have the same name, the page is behind it: `God Mode (Horse)`.
- Values are found as well: `blizzard` finds the Weather row.
- More than 50 results have pages (**L1 / R1**). **L3** on the results starts a new search.
- Objects, peds, wagons, models, items and speech lines are not in there, they have a search of their own (see below). If nothing is found, you can look for the same text in those lists with one press.

### Favorites and search of the long lists

**Objects**, **Peds**, **Wagons & Boats**, **Model Changer**, **Inventory** and **Speech** start with the same two rows:

| Row        | Description                                                                                             |
| ---------- | ------------------------------------------------------------------------------------------------------- |
| Favorite … | Your favorites of this list, for example **Favorite Objects**. They work like in the list: X spawns, gives or plays them |
| Search …   | Type a part of the name to search only this list                                                        |

- Hold **Square** on an object, a legendary animal, an item, a speech line or any search result to make it a favorite, and again to take it out. For peds, wagons and models, hold it on the **Model** row: it counts for the model that is chosen right now.
- A gold star on the left marks the favorites. On the **Model** row it is there while the chosen model is one.
- **R3** on a favorite or a search result shows where it is in the menu: its category, or its place in the **Model** row.
- Up to 300 in all lists together. **Settings → Save Config** keeps them after a restart.

### 1. Favorites

Your own page with the rows you use most. Hold **Square** on any row of the menu to add it, and
hold it again to take it out. A favorite is the same row as the original: it shows the same value and
does the same thing.

- A gold star on the left marks every favorite in the rest of the menu. A small golden controller next to it means the row has a hotkey.
- **R3** on a favorite takes you to the row in the menu itself, **Circle** brings you back to Favorites.
- The footer says where a favorite comes from, so you can tell the player's God Mode from the horse's: `From: Horse`.
- Some settings are on several pages, such as No-Clip. The footer then also names the others: `From: Player (shared with Horse, Wagon)`.
- Up to 64 rows. **Settings → Save Config** keeps them after a restart; until then the page says "Not saved yet".
- Objects, peds, wagons, models, items and speech lines have [favorites of their own](#favorites-and-search-of-the-long-lists) in their menus.
- Not possible: rows that already use Square or Triangle (clothing, satchel items, flight points, saved positions and outfits), number rows such as **POS X**, and lists of peds or objects around you, because they change all the time.

**Sets** use several favorites with one press, for example God Mode for you, your horse and the wagon's horses:

1. Add everything you want in the set to Favorites, then open **Create Set** at the bottom of the page.
2. Mark the rows with **X**. For an option such as Hour, **Left / Right** picks the value the set gives it.
3. **Save Set** asks for a name. The set is now at the top of Favorites, and holding **Triangle** gives it a hotkey like any other row.

- **X** or its hotkey switches everything in the set on together. If everything is on already, it all goes off together.
- Options get their value and actions run when the set is switched on. Switching it off only turns the toggles off. A set without toggles does everything on each press.
- The footer says how many are on: `2 of 3 on`.
- A tap on **Square** opens a set: add or take out rows, rename it or delete it (press twice).
- A set keeps its rows even if you remove them from Favorites. Submenus cannot be part of a set.
- Up to 20 sets with 20 rows each. **Settings → Save Config** keeps them, together with the favorites.

### 2. Player

| Feature                | Type            | Description                                                                                                                                                                                                     |
| ---------------------- | --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| God Mode               | Toggle          | Invincible player                                                                                                                                                                                               |
| Unlimited Stamina      | Toggle          | Stamina never drains                                                                                                                                                                                            |
| Overpowered Cores      | Toggle          | Keeps the cores at maximum                                                                                                                                                                                      |
| Unlimited Deadeye      | Toggle          | Deadeye never drains                                                                                                                                                                                            |
| Never Wanted           | Toggle          | No bounty or wanted level                                                                                                                                                                                       |
| Slow Motion            | Toggle          | Slows down the game                                                                                                                                                                                             |
| Player Ignore          | Toggle          | NPCs ignore the player                                                                                                                                                                                          |
| Invisibility           | Toggle          | Hides the player                                                                                                                                                                                                |
| Hide Satchel           | Toggle          | Hides the satchel on your hip; switching it off puts the same satchel back. Hidden again if the game puts it back on                                                                                            |
| Naked                  | Toggle          | Removes Arthur's clothing; switching it off puts the exact outfit back. Arthur only (other characters have no body under their clothes)                                                                         |
| No Ragdoll             | Toggle          | You no longer fall over from hits, explosions or collisions                                                                                                                                                     |
| Run In Camp            | Toggle          | Run and sprint in camp instead of the forced walk. Works in every walk zone a script sets up; your horse keeps the camp speed limit. Off brings the walk back                                                   |
| Tuberculosis Mode      | Toggle + option | Always a little ill: weak walk, slightly sick view, light coughs. Smoking starts an attack. D-Pad Left / Right picks Blinking or No Blinking, see [Tuberculosis Mode](#tuberculosis-mode)                        |
| Super Run / Super Swim | Toggle + speed  | Faster running and swimming. One row each: D-Pad Left / Right picks Fast, Super Fast or Extreme, X turns it on or off. The speed choice is saved                                                                |
| Super Jump             | Toggle + height | Jump 1 to 100 m high: D-Pad Left / Right sets the height, X turns it on or off. Lands softly without falling over. The height is saved                                                                          |
| No-Clip                | Toggle + speed  | One row: D-Pad Left / Right picks Slow, Normal, Fast or Very Fast, X turns it on or off. Left stick flies forward/back and strafes left/right along the camera, X rises, Square sinks, hold L3 for double speed |
| Money                  | Submenu         | Select an amount: **X** adds it, a tap on **Square** removes it                                                                                                                                                                           |
| Clear All Bounties     | Action          | Clears your bounty, wanted status and bounty hunter pursuit                                                                                                                                                     |
| Honor                  | Submenu         | Apply a chosen honor value, **Honor Max**, **Honor Min**, **Honor 0**; **Lock Honor** keeps it at the current value                                                                                             |
| Outfits                | Submenu         | See [Outfits](#outfits)                                                                                                                                                                                         |
| Clean Player           | Action          | Removes dirt and blood                                                                                                                                                                                          |
| Ragdoll                | Action          | Knocks you down for three seconds, also out of the saddle and with **No Ragdoll** or **Never Fall Off** on; both apply again once you are up                                                                    |
| Suicide                | Action          | Kills the player                                                                                                                                                                                                |

#### Tuberculosis Mode

- **Calm:** Arthur walks weakly and coughs lightly every 40 to 100 seconds, on foot or riding. The view is slightly sick, clearly weaker than in an attack and never with blinks. Nothing drains.
- **Attack:** starts with the first drag on a cigarette, cigar or pipe, from the satchel or from **Smoking** in Animations. Put out before that, it does nothing. The view gets much worse, the coughs get heavier and more frequent, and the health core drains (a full one lasts two minutes). A cigarette also takes 10 off the core at once, a cigar or pipe 25, and smoking again during an attack costs the same on top. The emptier the core, the worse it gets: blackout blinks and no sprinting, then only walking.
- **Getting out:** food and tonics that restore the health core buy time. After 30 seconds, filling the core ends the attack.
- **Collapse:** at an empty core he goes down, even in the middle of a smoke, as in "A Fork in the Road", with the original sound, the screen turns black, and he wakes up six hours later at the same spot with a quarter of his core. He still lies there for a moment before he gets up.

The collapse waits while he is riding, swimming, or being attacked. During missions he only coughs, the view is clear, and a running attack pauses. With a weapon drawn the cough is only heard. With Freeze Time on, no hours pass. Works with any human model; animals are not affected.

D-Pad Left / Right on the toggle picks **Blinking** or **No Blinking**. No Blinking leaves out the blackout blinks and stops one that is running right away; everything else stays the same. The choice can be changed at any time, also during an attack, and is saved with the config.

The walk style is always Weak while the mode is on, whatever Walk Style in Animations says. The style picked there comes back when the mode is turned off.

### Outfits

| Feature                          | Description                                                                                                                                                                                                                                                                                                                                                                        |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The Wittemore (High / Low Honor) | Equips the blue or red Wittemore suit                                                                                                                                                                                                                                                                                                                                              |
| Custom Clothing                  | One row per category: hats, hair, coats, shirts, vests, pants, boots, gloves, neckties, neckwear, suspenders, spats, chaps, accessories, belts, gunbelts, badges, cloaks, satchels, spurs, holsters, masks |
| Beard & Face Hair                | Chin beards, chops and mustaches, plus **Shave Clean** |
| Hairstyles                       | The hair of everybody in the game, also John's and women's: pick a person, **X** wears their hair. Many townsfolk have another hairstyle when you press **X** again. **My Own Hair** brings yours back, **No Hair** takes it off. Lasts until you reload |
| Save Current Outfit              | Saves everything you wear, with hair and beard, under a name you type in. A name that is already used gets a number |
| Load Outfit                      | Your saved outfits, 50 per page: **X** wears one, **Triangle** renames it, **Square** twice deletes it |

Custom Clothing and Beard & Face Hair start with what you really wear, and the first choice of every row is **Off**.

- **Left / Right** puts the piece on right away, so you see it while you scroll.
- **X** undoes the row, **Square** takes the piece off.
- **Reset All** brings back exactly what you wore before the changes, also after leaving the page.
- **Apply All** keeps the current look as the new starting point for Reset All.
- **Current (not listed)** stands for a piece you wear that the list does not have.

Clothing and facial-hair entries show their in-game names.

**Saved outfits** (up to 200) are kept in `/data/ColtMenu/Outfits.txt` and written right away, no Save
Config needed. **Save Current Outfit** and **Load Outfit** are also at the bottom of Custom Clothing. The
face and body are never changed. Hair and beard only come along for the character the outfit was saved with.

### 3. Weapon Options

| Feature                              | Type   | Description                                                                                                                                                              |
| ------------------------------------ | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Infinite Ammo                        | Toggle | Ammunition never runs out                                                                                                                                                |
| One Hit Kill                         | Toggle | Every hit kills                                                                                                                                                          |
| Shoot Gang Members                   | Toggle | You can aim at and hit friends, also in camp and also spawned ones. Whoever is hit fights back, with fists or a gun. Off by itself during missions |
| Give Weapons                         | Submenu | Every weapon on its own, sorted into Revolvers, Pistols, Repeaters, Rifles, Sniper Rifles, Shotguns, Bows, Thrown Weapons, Melee Weapons and Tools. You hold it right away. **Online** has the weapons of Red Dead Online, see [below](#online-weapons) |
| Give All Weapons / Take All Weapons  | Action | Add or remove every weapon                                                                                                                                               |
| Give All Ammo                        | Action | Fills every ammo type to what your satchel holds, without giving or switching weapons. Throwables are filled only if you carry them                                      |
| Give All Weapons To Horse            | Action | Gives the horse every weapon                                                                                                                                             |
| Equip Semi-Auto / Equip Best Weapons | Action | Equips the weapons from the preset                                                                                                                                       |
| Unlock Dual Wield                    | Toggle | Use two sidearms at once without the off-hand holster from the story: pick the second one in the weapon wheel. Off takes it away again unless you already had dual wield |
| Max Upgrade All Weapons              | Action | Applies the best upgrades                                                                                                                                                |

#### Online weapons

**Give Weapons → Online** has 21 weapons of Red Dead Online for story mode, in the same kind of categories:

| Category | Weapons |
| -------- | ------- |
| Revolvers | Navy Revolver, Navy Revolver (Crossover) |
| Rifles | Elephant Rifle |
| Bows | Improved Bow |
| Thrown Weapons | Bolas (4 kinds), Poison Bottle |
| Melee Weapons | Knives (Horror, Rustic, Trader), Machetes (Collector, Horror), Hammer |
| Tools | Lantern (Halloween), Reinforced Lasso, Improved Binoculars, Advanced Camera, Metal Detector, Moonshine Jug |

- They are off until you turn on **Use Online Weapons** or give yourself one of them. The game stands still for a moment while it loads their files, they are already on your console.
- They stay in your save. To find them again after a restart, ColtMenu has to be running **before** you load the save. If you load it without the menu or with the switch off, the game leaves out only the Online weapons; everything else in your inventory stays. Once the game has saved like that, they are gone from that save.
- This switch does not need Save Config, because it belongs to your save. It is kept in `/data/ColtMenu/OnlineWeapons.txt`.
- If the game fails to start twice in a row with them, ColtMenu turns them off by itself. Deleting the file does the same.
- Try them with a separate save first.

Names and data formats: [rdr3_discoveries](https://github.com/femga/rdr3_discoveries) and
[rage-parser-dumps](https://github.com/alexguirre/rage-parser-dumps).

### 4. Horse

| Feature               | Type   | Description                  |
| --------------------- | ------ | ---------------------------- |
| God Mode              | Toggle | Invincible horse             |
| Unlimited Stamina     | Toggle | Horse stamina never drains   |
| Invisibility          | Toggle | Hides the horse              |
| Super Run             | Toggle + speed | Faster horse: D-Pad Left / Right picks Fast, Super Fast or Extreme, X turns it on or off. Jumps keep their speed but no longer shoot forward. The speed is saved |
| Super Jump            | Toggle + height | Horse jumps 1 to 100 m high: D-Pad Left / Right sets the height, X turns it on or off. Press the horse jump button as usual; horse and rider land softly. The height is saved |
| Never Fall Off        | Toggle | You cannot be thrown off     |
| No Ragdoll            | Toggle | Your horse no longer falls over; it stays on the last or saddle horse after dismounting |
| No-Clip               | Toggle + speed | Same as in Player    |
| Speed Display         | Option | Off, MPH or KM/H             |
| Get On Horse          | Action | Mounts your horse            |
| Bring Horse To Me     | Action | Calls the horse to you       |
| Ragdoll               | Action | Knocks your horse down for three seconds, also with **No Ragdoll** on; it gets up by itself |
| Claim Horse           | Action | The horse you sit on becomes your main horse, with map icon, bonding and your saddle. Your old one becomes your second horse; if you already had a second one, it leaves you (you are asked first). Both come when you whistle, and mules and donkeys too |
| Change Breed          | Submenu | Your own horse looks like any other horse of the game, also like the ones of the gang (Micah's Baylock, The Count, ...). It keeps its bond, its saddle and its abilities. **Its Own Look** brings the old coat back |
| Max. Bonding Level    | Action | Maximum bonding              |
| Upgrade Saddle & Tack | Action | Opens the tack upgrade       |

### 5. Wagon

Everything here works on the wagon you sit on, or else the last wagon you used (drove,
rode on or spawned). Trains are never affected. Each action reports whether it worked.

| Feature                   | Type    | Description                 |
| ------------------------- | ------- | --------------------------- |
| Flip Upright              | Action  | Turns the wagon upright     |
| Repair                    | Action  | Repairs the wagon           |
| Get In                    | Action  | Takes the driver seat, or a free passenger seat when it is taken |
| Bring Wagon To Me         | Action  | Moves the wagon and its team next to you |
| Ragdoll Horses            | Action  | Knocks the hitched horses down for three seconds, also with **Keep Horses Hitched** on; they get up by themselves |
| Unbreakable               | Toggle  | The wagon takes no damage and nothing breaks off (wheels, axles, tyres) |
| Horses God Mode           | Toggle  | The hitched horses are invincible |
| Keep Horses Hitched       | Toggle  | The yoke cannot break and the horses cannot come loose or ragdoll; a horse that still comes loose is put back and hitched again facing forward, and one hitched backwards is turned around |
| Never Fall Off            | Toggle  | You cannot be knocked off; if a crash still throws you off without pressing exit, you are put straight back on your seat |
| No-Clip                   | Toggle + speed | Same as in Player    |
| Speed Display             | Option  | Off, MPH or KM/H            |

All Wagon toggles are saved with Save Config.

### 6. Inventory

| Feature              | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Favorite Items, Search Items | Your marked items and a search by name, see [favorites and search](#favorites-and-search-of-the-long-lists) |
| Manage Inventory     | The menu's items you carry, sorted by name. Left/Right changes the count (Left stops at 1); Square twice removes the item completely. The journal, satchel, pouches, documents, story items and Arthur's pocket watch are never listed                                                                                                                                                                                                                                                                                                                                                              |
| Infinite Consumables | Toggle below Manage Inventory: tobacco, alcohol, tonics, food, horse care, herbs, raw meat, kit items and bait you use are put back a moment later, so 3 cigarettes stay 3. Opened items (a started bottle of medicine or whiskey, a started cigarette box) are covered too: using one keeps it, and opening a full one leaves the satchel as it was. It can't tell using from selling or handing over, so those come back too. Only small losses (up to 5 of an item) are put back, never a whole inventory change; valuables, trinkets, pelts and watches are not covered. Saved with Save Config |
| Amount               | How many of an item one press adds (1 to 99)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Categories           | Tobacco & Alcohol, Tonics & Remedies, Snacks & Canned Food, Fresh & Foraged Food, Cooked Meat, Horse Care, Herbs & Ingredients, Kit, Fishing Bait & Lures, Valuables, Trinkets & Talismans, Pelts, Feathers, Animal Parts & Fish, Legendary Animal Parts                                                                                                                                                                                                                                                                                                                                            |

Press X on an item to add it to your satchel. Items keep the game's limit per item:
when a stack is full, the toast says there is no room, and an amount that only
partly fits adds what fits. Pelts, goat hair and sheep wool have one row each:
Left/Right picks Perfect (the default), Good or Poor, and X adds that quality. Item names come from the game. The item list is from
[Rampagio](https://github.com/Evasion3356/Rampagio)'s catalog (MIT).

### 7. Teleport

| Entry                | Contents                                       |
| -------------------- | ---------------------------------------------- |
| Teleport to Waypoint | Looks for the ground at the map waypoint first, then puts you there |
| Saved Positions      | Your own teleport spots, see below             |
| Towns                | Town list                                      |
| Landmarks            | Landmark list                                  |
| Shops                | **General Stores**, **Gunsmiths**, **Doctors** |
| Saloons              | Saloon list                                    |

**Saved Positions**: **Save Current Position** stores where you stand (and the way you face) as
"Position 1", "Position 2", ... Below the line are all saved positions, 50 per page; with more
than one page a **Page** row appears under Save Current Position (D-Pad Left / Right, or L1 / R1 anywhere).
X teleports there, Triangle renames the entry with the system keyboard, Square twice deletes it.
The list is kept in `/data/ColtMenu/SavedPositions.txt` (up to 200 positions) and written
right away, no Save Config needed.

### 8. Spawner

| Menu                | Feature                                            | Description                                                                                                                                                                                                                                                                                                                                                                                                              |
| ------------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Peds**            | Favorite Peds, Search Peds                         | Your marked peds and a search by name, see [favorites and search](#favorites-and-search-of-the-long-lists) |
|                     | Group / Model                                      | Choose a group and a model                                                                                                                                                                                                                                                                                                                                                                                               |
|                     | Gender                                             | For horses and animals the game has as male and female, see [Gender](#gender) |
|                     | Spawn As Enemy, Freeze In Place                    | Toggles applied to new peds                                                                                                                                                                                                                                                                                                                                                                                              |
|                     | Spawn                                              | Spawns the selected ped                                                                                                                                                                                                                                                                                                                                                                                                  |
|                     | Legendary Animals                                  | Spawn the story legendaries with their legendary coats: Bear, Beaver, Boar, Buck, Bullgator, Cougar, Coyote, Elk, Fox, Moose, Panther, Pronghorn, Ram, Wolf and Tatanka Bison                                                                                                                                                                                                                                            |
|                     | Spawned Peds                                       | Tick one or several peds, or turn on **Apply To All**, then open **Actions**: **Animations**, **Outfits**, Possess, Follow Me, Attack Me, Bring To Me, Give Revolver, Stop What They Are Doing, Fight For Me, Run From Me, Hands Up, Wander Off, Double Speed, Invisible, Visible, Heal, Bring Back To Life, God Mode, Make Mortal, Ragdoll, Set On Fire, Kill, Freeze, Unfreeze, Hogtie, Untie                                                               |
| **Wagons & Boats**  | Favorite and Search Wagons & Boats                 | The same for wagons and boats |
|                     | Model / Spawn                                      | Choose a model and spawn it                                                                                                                                                                                                                                                                                                                                                                                              |
|                     | Spawned Wagons                                     | Select, delete or delete all listed                                                                                                                                                                                                                                                                                                                                                                                      |
| **Objects**         | Favorite Objects, Search Objects                   | The same for objects, from all categories. **Place By Hand** works there too |
|                     | Place By Hand                                      | Toggle (on by default): the object under the cursor is already there and follows where you look, see below                                                                                                                                                                                                                                                                                                                  |
|                     | Spawn Frozen                                       | Toggle: new objects do not move after surface placement                                                                                                                                                                                                                                                                                                                                                                  |
|                     | Trigger Physics On Spawn                           | Toggle: new unfrozen objects with physics drop at once                                                                                                                                                                                                                                                                                                                                                                   |
|                     | 34 categories                                      | 4,810 objects, sorted by label, 50 per page: barrels, camp, furniture, kitchen, food, lamps, clothing, tools, weapons, farm, fences, doors, signs, graveyard, trees, rocks and more                                                                                                                                                                                                                                      |
|                     | Spawned Objects                                    | The same list for objects. **Edit** has **Place By Hand**, **Duplicate**, **Put On Ground**, the **Freeze** toggle, **Trigger Physics** and the position and rotation: **POS X/Y/Z** and **ROT X/Y/Z** for one object, **MOVE X/Y/Z** and **ROTATE X/Y/Z** for several. **Move Step** (0.01 to 10) and **Rotate Step** (0.01 to 90) set how far one press goes|
| **Train**           | Train / Direction                                  | Choose one of 32 trains (passenger, cargo, army, trolleys, handcart, ghost train, ...) and the direction of travel                                                                                                                                                                                                                                                                                                       |
|                     | Drive Off-Track                                    | Off by default. When on, the next Spawn Train puts only the engine down in front of you, free of the tracks: drive it anywhere with **X** / **R1**, steer with the **left stick**; it follows the ground but passes through obstacles. Flip Train turns it round on the spot                                                                                                                            |
|                     | Spawn Train                                        | Spawns the train on the nearest tracks with no crew and seats you in the engine (the handcart sets you down beside it; get on with the enter button). Drive like a story train: **X** accelerates, **R1** brakes and then reverses (up to half the top speed), **L2** rings the bell, **L3** blows the whistle, **left stick left/right** remembers which way to take at the coming junctions, up/down stops changing them; with neither pressed it holds its speed |
|                     | Junction Control                                   | On by default. Turn off and the left stick never changes a junction                                                                                                                                                                                                                                                                                                                                                      |
|                     | Max Speed, Acceleration                            | Top speed from 30 to 250 km/h; acceleration also sets how hard R1 brakes                                                                                                                                                                                                                                                                                                                                                 |
|                     | Get In, Flip Train, Stop Train, Delete Train       | Get back into the engine, turn the train round on the spot (it keeps its speed and you stay at the controls), stop at once, or remove the train (you are set down beside it)                                                                                                                                                                                                                                             |
| **Hot Air Balloon** | Spawn Hot Air Balloon, Delete Balloon              | Spawns a hot air balloon in front of you and puts you in the basket, or removes it. **L2/R2** work the burner (the game's own controls); the **left stick** pushes the balloon where the camera looks, let go and it slows to a hover                                                                                                                                                                                    |
|                     | Enter Balloon, Exit Balloon                        | Get into the basket or climb out (mind the drop). Standing in the basket, **Triangle** also takes the controls                                                                                                                                                                                                                                                                                                           |
|                     | Unbreakable, Repair Balloon                        | Toggle (on by default) so the balloon takes no damage; Repair replaces it with a new one at the same spot                                                                                                                                                                                                                                                                                                                |
|                     | Speed, Response                                    | How fast it drifts when steering (1-50, default 10) and how quickly it reacts to the stick (1-50, default 2)                                                                                                                                                                                                                                                                                                             |


Object spawning attempts to place objects on the surface below before applying
Freeze or Physics. If placement fails, a warning is shown and the object's
position can be adjusted in **Spawned Objects**.
Large objects such as trees and rocks appear further away, so they do not land on you.
Objects marked with a weight icon have physics: they can fall and be pushed. All others
(such as anvils, trees and rocks) are always frozen, because they would fall through the
ground. You can still move them in **Edit**, where **Trigger Physics** is only shown when a
selected object has physics. An object that does not react to physics or falls through the
ground anyway is frozen in place and loses its icon until the game is restarted.

How much you can spawn at the same time depends on the console:

| Console       | Peds | Wagons | Objects |
| ------------- | ---- | ------ | ------- |
| PS4           | 40   | 20     | 300     |
| PS4 Pro       | 60   | 24     | 500     |
| PS5 / PS5 Pro | 80   | 32     | 1000    |

These are the most the menu allows. The game itself only has room for a fixed number of peds,
wagons and objects, and it shares that room with towns, camps and missions. The menu checks it
before every spawn and always leaves some free, because the game crashes when it runs out. So in a
busy place or during a mission less may fit. The spawned lists show how many more fit right now.
Lists with more than 50 entries have pages.

In **Spawned Peds** and **Spawned Objects**, **Sort By** lists the last spawned or the
nearest first, and you can delete the selected ones or all. With nothing selected,
**Actions** and **Edit** work on the one you spawned last.

On the spawner pages, arrows in the game show what is what, and the menu footer explains
the colors in use: **red** is the row under the cursor, **yellow** the one you spawned or
selected last, **blue** the other selected ones. On the **Edit** page a **white** arrow shows the
middle that several objects turn around. Spawning something never deselects anything.

With several objects selected there is no single position to show, so **MOVE** and
**ROTATE** start at 0 and count how far you went. **Origin** says what they turn around:

| Origin              | What happens                                                                          |
| ------------------- | ------------------------------------------------------------------------------------- |
| Center Of Selection | The default: they turn as one around their middle, so the arrangement keeps its shape |
| Individual Origins  | Every object turns on its own and stays where it is                                   |
| Last Selected       | They turn as one around the object you selected last                                  |
| Where I Stand       | They turn as one around you (only on the **Edit** page)                               |

#### Placing by hand

With **Place By Hand** on, you see every object in the game while you scroll through a category: the
one under the cursor follows the middle of the screen. **X** takes it. Then look where it should go,
turn it with **D-Pad Left / Right** and put it down with **X**, or cancel with **Circle**. Either way
you are back in the list with the next one in front of you.

**ROTATE X/Y/Z** turns or tilts it, and its lowest point stays on the ground. **MOVE X/Y/Z** moves it
away from the point you look at, **MOVE Z** up or down. **Follow** switches to a fixed distance in
front of you, and MOVE then counts from there. The next object starts with the same values;
**Reset Move And Rotate** sets them back to 0.

**Put Down And Take A Copy** leaves it there and hands you the next one, which is quick for
fences, chairs or a row of barrels. **Spawn Frozen** and **Trigger Physics On Spawn** are on this
page too, and they are the same settings as on the Objects page.

**Edit → Place By Hand** picks up objects that are already there, also several at once. They keep
their arrangement, and **Circle** puts them back where they were. **Freeze** and **Trigger Physics**
decide whether they stay in place or fall once you put them down. While you carry something it has
no collision.

**Origin** is the same setting as on the **Edit** page. With **Last Selected**, the object you selected
last is the one that follows your look, and the others keep their places around it.

#### Gender

The **Gender** row is below the model of horses and animals, here and in the Model Changer. Left / Right picks Male
or Female:

- Horses: stallion or mare.
- Elk, moose, buffalo, pronghorn and bighorn sheep: the males have the antlers or the bigger horns.
- Whitetail buck and doe, bull and cow, rooster and chicken are two models: the row takes you to the other one in the list.
- The game has only one look for all other animals, the row is gray there.

#### Follow Me and Fight For Me

- **Follow Me**: they walk, jog or run to stay with you, and set off again when something stopped them.
- **Fight For Me**: they get a revolver, stay with you and fight whoever attacks you or them, or whoever you hit.
- **Stop What They Are Doing** ends both.

#### Character outfits

**Outfits** in the actions of Spawned Peds and the Inspector, and **Character Outfits** in the Model Changer, have the clothes the
story uses for its people: Dutch, Micah, John and about 370 others, from the snow of chapter 1 to the epilogue. **Random Outfit** works for everybody.
Outfit names come from [rdr3_discoveries](https://github.com/femga/rdr3_discoveries).

### 9. Model Changer

Choose a ped model from the categorized lists, then select **Change Model**. **Protagonists**, the first
list, has Arthur Morgan and John Marston; Arthur comes back with his own clothes and weapons, like with
**Reset To Arthur**. Horses and animals also have the [Gender](#gender) row. **Favorite Models** and **Search Models** find a model
without scrolling, see [favorites and search](#favorites-and-search-of-the-long-lists).
**Online**, here and as a group of **Spawner → Peds**, has 39 people of Red Dead Online. The first model from there or from
**Multiplayer** switches on their files, which are already on your console: the game stands still for a moment then, once per
start of the game. Nothing of it gets into your save.
Weapons, equipped slots and ammunition captured from Arthur are also restored
when switching from an animal to a human model. **Reset To Arthur** attempts to
restore Arthur's captured appearance and weapons. In the epilogue the same goes for
John, and the row is called **Reset To John**. Other people cannot reload by themselves, so their magazine fills up
without an animation as long as they carry ammo. Fish, sharks and the sea turtle die on land: swim first. These backups only last until
restart and do not capture individual weapon customizations or duplicate weapon
instances. If restoration is incomplete, retry **Reset To Arthur**. Back up your
save before using this
feature and reload it without saving if weapons disappear. The model change also
updates the story's player state.
Some models may not be usable as player models. Dismount, leave vehicles and
disable No-Clip and Naked before changing models. Bird control contexts are
enabled while the menu is closed and No-Clip and teleport are inactive.

As a predator you can attack, without switching anything on: bears, cougars, panthers, wolves, coyotes, foxes, dogs,
alligators, snakes, badgers and a few more. **R2** attacks the one you locked on to, or the closest one in
front of you. **L2 + R2** kills; cougars, panthers, wolves, dogs and bears cling to a person
on foot and bite, everyone else gets a deadly bite or blow. Your own horse is only attacked when you lock on
to it. The animal gets its own natural weapon for this, which is taken away again when you change back.
Horses, mules and donkeys kick with their hooves to the side the victim is on, or out behind if nobody is near.

#### Possess

**Possess Nearest Ped** (here and in the Inspector) and **Possess** (in the actions of the Inspector and of Spawned Peds) make you
somebody who is already there: their model, their clothes, their place, also on their horse or wagon. People come first, animals only
if nobody else is near; a red arrow shows who it would be while the cursor is on the row. The ped you take over is gone; one that the story needs is hidden and comes back when you change again.
**Reset To Arthur** ends it. Not possible during missions.

#### John's hair

The playable John Marston has no hair of his own in the game, only the story gives him some. The menu puts John's hair from the
cutscenes on him a moment after you spawn him or change into him. Another hairstyle or **No Hair** from **Hairstyles** stays.

### 10. Animations

| Feature               | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Emotes                | The 33 emotes of story mode, each with its emote-wheel icon, in Actions, Greetings, Reactions and Taunts. Upper Body Only keeps you walking (on a horse or a wagon it is always the upper body); Play Voice (on by default) adds one of Arthur's lines to greetings, taunts and a few others; Stop Emote ends one early. **Online** has the emotes of Red Dead Online, see [below](#online-emotes) |
| Stop All Animations   | Ends the running animation                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Loop Animations       | Toggle: animations repeat until stopped                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Play Sounds           | Toggle (on by default): adds the matching voice where the game has one, such as coughs and pained groans on collapses. **Collapse** plays the original scene from "A Fork in the Road" with its own sound (Arthur only, not looped). Looped coughs keep coughing                                                                                                                                                                                                                                               |
| Walk Style            | Normal, Weak, Injured, Injured Leg, Very Drunk, Sad, Depressed; X applies                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Smoking               | Arthur smokes, with a real cigarette, cigar or pipe in his hand. **On The Move** (cigarette, cigar) is the quick smoke from the satchel: he keeps walking or riding, you need none and none is used up, but it affects the cores as usual. The others are played on the spot. Cigarettes: three styles, Nervous Cigarette, Sit On The Ground, Lean Back On A Wall. Then Cigar, Pipe and Lean On A Railing (a pipe). Stand at a wall or railing for those. Moving the left stick or **Stop Smoking** ends them  |
| Arthur's tuberculosis | Cough, Hard Cough, Standing Cough, Coughing Fit, Cough & Fall Off Horse (Left/Right), Collapse, Steady Yourself (Left/Right), Stumble & Collapse, Fall To The Ground, Lie On The Ground, Climb Uphill Coughing, Pass Out On Horse, Weary On Horse, Sick Idle, Freezing Collapse                                                                                                                                                                                                                                |
| General               | Hacking Cough, Coughing, Sick (Hosea), Sick & Dying, Warm Hands, Drunk Dancing                                                                                                                                                                                                                                                                                                                                                                                                                                 |

#### Online emotes

**Animations → Emotes → Online** has the 85 emotes of Red Dead Online that story mode does not have by itself, and its gun spinning:

| Category | Emotes |
| -------- | ------ |
| Actions | Air Banjo, Beckon, Biting Gold Coin, Check Pocket Watch, Coin Flip, Follow Me, Howl, Hypnosis Pocket Watch, Idea, Let's Craft, Let's Fish, Let's Go, Let's Play Cards, Listen, Look Into The Distance, Look Yonder, New Threads, Posse Up, Prayer, Rock Paper Scissors, Scheme, Skyward Shooting, Smoke Cigar, Smoke Cigarette, Snot Rocket, Spin & Aim, Spooky, Stop Here, Take Notes, Wet Your Whistle |
| Dances | Awkward, Carefree (A), Carefree (B), Confident (A), Confident (B), Drunk (A), Drunk (B), Formal, Graceful, Old, Wild (A), Wild (B) |
| Greetings | Flying Kiss, Gentle Wave, Get Over Here, Handshake, Hat Flick, Number Seven, Outpour, Rough Housing, Subtle Wave, Tada, Tip Hat |
| Reactions | Amazed, Applause, Clap Along, Facepalm, Hangover, Hush Your Mouth, Jovial Laugh, Phew, Scared, Shrug, Shuffle, Sniffing, Surrender, Thanks, This Guy, Thumbs Down, Wag Finger |
| Taunts | Best Shot, Chicken, Cock A Snook, Cougar Snarl, Cruisin' For A Bruisin', Cuckoo, Fiddlehead, Finger Slinger, Frighten, Gorilla Chest, I'm Watching You, Insignificant, The Ripper, Versus, War Cry |
| Gun Spinning | Reverse Spin, Spin Up, Reverse Spin Up, Alternating Flips, Shoulder Toss, Figure Eight Toss |

- The first one switches on their files, which are already on your console. The game stands still for a moment then, once per start of the game.
- Nothing of it gets into your save, and there is nothing to turn off.
- Dances need the whole body: get off your horse or wagon first.
- For **Gun Spinning** draw a revolver or a pistol first. With two of them he spins both. Another trick can be picked while he spins, **Stop Emote** ends it.

Press X on an animation to play it. After one that ends on the ground, the ped stays
down for a moment and gets up normally. The first time, the animation is loaded and
starts on its own a moment later. The
same **Animations** submenu is under **Actions** in **Spawned Peds** and in the Inspector;
there it animates the selected peds. Walk Style is only in this menu and applies to
the player.

### 11. Speech

Arthur's voice lines, about 950 of them, taken from the game's speech banks and
grouped into categories: Coughing, Greetings,
Insults & Taunts, Defuse & Calm, Threats & Robbery, Combat, Law, Horse, Animals &
Hunting, Drunk, Camp and Other. Long categories are split into pages.

| Feature     | Description                                                                |
| ----------- | -------------------------------------------------------------------------- |
| Favorite Speech, Search Speech | Your marked lines and a search by name, see [favorites and search](#favorites-and-search-of-the-long-lists) |
| Stop Speech | Stops the line being spoken                                                |
| Loop Speech | Toggle: repeats the last line as soon as Arthur stops talking              |
| Style       | Normal, Shouted or Frontend (heard at full volume, wherever the camera is) |

Press X on a line to speak it. Each line has several takes, and a random one is
picked every time. The lines are Arthur's own, so after a model change most of
them stay silent.

### 12. Camera

| Entry                     | Contents                                                                                                                                                                                                                                                                                                                           |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Free Cam                  | Fly around with your own camera while you stay where you are, see [Free Cam](#free-cam)                                                                                                                                                                                                                                            |
| Views                     | Cameras that move by themselves while you play on, see [Views](#views)                                                                                                                                                                                                                                                             |
| Camera Flight             | Set up to 32 points and fly smoothly through all of them, with their angle and zoom. **Seconds Per Point**, **Repeat** (Once, In Circles, Back And Forth), **Always Look At Me**. X on a point goes there with the Free Cam, Square removes it. Without the Free Cam, **Add This Picture As A Point** takes what you see right now |
| Watch Someone             | People and animals around you, nearest first. X lets the camera follow one of them; the Views and the Free Cam are about them then. **Me** brings it back                                                                                                                                                                          |
| Lens                      | For the Free Cam, the Views and the flights: **Field Of View** (5 to 130 degrees), **Tilt**, **Depth Of Field** (up to **Miniature World**, which makes the world look like a model), what to **Focus On**, **Handheld Shake** (up to Earthquake) and **Motion Blur**. **Reset The Lens** gives you the normal picture again                      |
| Filters & Effects         | For the whole game, also without the Free Cam, see [Filters & Effects](#filters--effects)                                                                                                                                                                                                                                          |
| Game Camera               | The normal camera while you play: **View** (Close, Normal, Far, First Person), **Own Distance** (1 to 35 m), **Own Shoulder**, **Own Field Of View** (25 to 110 degrees, normal again while you aim), **Look Straight Up And Down**, **No Camera Shake**                                                                           |
| Hide HUD                  | Toggle: no HUD and no map while the menu is closed. The Free Cam has its own switch                                                                                                                                                                                                                                                |
| Everything Back To Normal | Turns off everything on these pages                                                                                                                                                                                                                                                                                                |

### Free Cam

Turn it on with X, D-Pad Left / Right picks the speed (Snail to Rocket). You stay where you
are and cannot be moved meanwhile. The buttons work while the menu is closed:

| Button                   | Action                                            |
| ------------------------ | ------------------------------------------------- |
| Left stick / right stick | Fly / look. Both also work while the menu is open |
| X / Square               | Up / down                                         |
| L3 (hold)                | Double speed                                      |
| L2 / R2                  | Zoom out / in                                     |
| L1 / R1                  | Tilt the picture                                  |
| Triangle                 | Teleport me here, the camera stays                |
| D-Pad Up                 | Level picture and normal zoom again               |
| D-Pad Down               | HUD and map on / off                              |
| D-Pad Left               | Add a point for a Camera Flight                   |
| D-Pad Right              | The camera stays, you can move again              |
| Circle                   | Leave the Free Cam, back to the player            |

- **Teleport Me Here** puts you on the ground below the camera, which stays. **Teleport Me Here
  And Leave** also ends the Free Cam. Your horse or wagon comes along.
- **Back To Where I Was** undoes the last teleport from here.
- **Camera Stays, I Walk** with **Always Look At Me** or **Move Along With Me** makes your own
  camera angle for playing. In Camera Flight and Watch Someone the same switch is called
  **I Can Walk Meanwhile**.
- With **Place By Hand** in the spawner, objects follow where the Free Cam looks.
- **Bring The Camera To Me** puts the camera back behind you.
- **Smooth Flying**, **Look Speed** and **Invert Up / Down** change how it flies.
- **Show The Buttons** shows the button help for a moment when the menu closes. Turn it off for a clean picture.

The Free Cam ends when you die and when the screen turns black (sleeping, some missions). It
cannot be used together with No-Clip.

### Views

| View             | What it does                                                                                     |
| ---------------- | ------------------------------------------------------------------------------------------------ |
| Orbit            | Circles around you                                                                               |
| Top Down         | From straight above, like the first GTA                                                          |
| Side View        | Always from the same side, like a 2D platformer                                                  |
| Face To Face     | Always in front of your face                                                                     |
| Boot Cam         | Just above the ground, right behind you                                                          |
| Through The Eyes | Of your horse, or of whoever you watch                                                           |
| TV Broadcast     | Waits ahead of you, films you passing by, then cuts to the next spot. Best on a horse or a train |
| Vertigo          | Zooms in while moving away: only the background changes                                          |

Select a view again to turn it off. Distance, height, direction and speed are below the list,
depending on the view. Scenes of the game are shown with their own cameras.

### Filters & Effects

| Feature              | Description                                                                                                                       |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Photo Filter         | The 38 filters of the photo mode, with **Filter Strength**                                                                        |
| Screen Effect        | 56 effects of the game, such as Drunk, Old Film, Eagle Eye, Dark Glasses or Old Photo, with **Effect Strength**                   |
| Mood                 | Light, fog and colors from missions, dreams and trailers, such as Thick Fog, Sandstorm or Night In Colter, with **Mood Strength** |
| Brightness, Contrast | From 0 and 100 % on. While one of them is changed, the picture no longer adapts to light and dark                                 |
| Picture Format       | Black bars: Cinema 2.39:1 and 1.85:1, Extra Wide 3:1, Old TV 4:3, Square 1:1, Phone 9:16                                          |
| Guide Lines          | Thirds, Golden Ratio or Center Cross                                                                                              |
| Speed Of Time        | Half Speed down to Stopped. The Free Cam and Camera Flights keep their own speed, so you can fly around a frozen moment           |

A filter, an effect and a mood can be combined. **Turn All Of This Off** ends everything on this page.

### 13. World

| Feature                        | Type    | Description                                                                                                                                                     |
| ------------------------------ | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Weather & Time                 | Submenu | See [Weather & Time](#weather--time)                                                                                                                            |
| Inspector                      | Submenu | See [Inspector](#inspector)                                                                                                                                     |
| Reveal Map (Remove Fog of War) | Action  | Uncovers the whole map                                                                                                                                          |
| Skip Checkpoint On First Fail  | Toggle  | The fail screen of a mission offers the game's own **Skip Checkpoint** after the first fail instead of the third. A few fails never allow it                    |
| Skip Checkpoint Now            | Action  | Only during a mission: kills the player, even with God Mode on, so that the fail screen comes up. Choose **Skip Checkpoint** there. God Mode is back afterwards |

### Weather & Time

| Feature                 | Type            | Description                     |
| ----------------------- | --------------- | ------------------------------- |
| Date and time display   | Info            | Shows the in-game date and time |
| Weather + Apply Weather | Option / Action | Sets the weather. **X** on the Weather row does the same |
| Lock Weather            | Toggle          | Keeps the current weather       |
| Hour, Minute + Apply Time | Option / Action | **X** on Hour or Minute sets only that one, Apply Time both |
| Freeze Time             | Toggle          | Stops the clock                 |
| Day, Month, Year + Apply Date | Option / Action | **X** on one of them sets only that one, Apply Date all three (1890–1920) |

### Inspector

Select peds around you and run the Spawned Peds actions on them.

| Feature      | Description                                                                                                                                                               |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Apply To All | Toggle: actions target every listed ped instead of the selection                                                                                                          |
| Radius (m)   | 1 m to 150 m                                                                                                                                                              |
| Filter       | **All** (replaces the categories), **Law / Bounty**, **Gang**, **Civilians**, **Animals**, **Mounted**, **Deselect Dead Peds** (off by default), **Exclude Player Horse** |
| Actions      | **Animations**, **Outfits**, **Possess** and the Spawned Peds action list, applied to the targets                                                                                                   |
| Possess Nearest Ped | You become whoever is closest, see [Possess](#possess) |
| Hogtie Nearest Ped | Ties up the closest living person who is not tied up yet. They stay tied until you cut them free or use **Untie** |
| Deselect All | Clears the selection                                                                                                                                                      |
| Ped list     | Nearby peds as `(7m) Name`, sorted live by distance; X selects or deselects. Peds that leave the radius or filter are deselected                                          |

Selected peds show a blue arrow above their head, the ped under the cursor a red one.
With Apply To All every listed ped is marked blue. While the cursor is on **Possess Nearest Ped** or
**Hogtie Nearest Ped**, the red arrow shows who it would be. **Hogtie** and **Untie** in the actions work on every
living person among the targets, animals are left out. The menu footer explains the colors.

The game's nearby-ped scan only returns living peds, so corpses cannot be found by
scanning. A ped that is already in the list stays listed when it dies, so you can still
act on it, for example with **Bring Back To Life**. Turn on **Deselect Dead Peds** to
drop peds from the list and the selection as soon as they die.


### 14. Settings

| Feature                        | Type   | Description                             |
| ------------------------------ | ------ | --------------------------------------- |
| UI Position / Toast Position   | Option | Where the menu and notifications appear |
| Hotkeys                        | Submenu | See [Hotkeys](#hotkeys)                |
| Remote Menu                    | Submenu | See [Remote Menu](#remote-menu)       |
| Save Config                    | Action | Writes the settings, all favorites, sets and hotkeys to their files |
| Load Config                    | Action | Goes back to what was saved last, also for favorites, sets and hotkeys |
| Delete Config                  | Action | Deletes the saved settings, favorites, sets and hotkeys; what is set right now stays until the game restarts |

### Remote Menu

Use this menu on your phone, tablet or PC. There is no app to install, any browser in the same network works.

1. Open **Settings → Remote Menu** and switch **Remote Menu** on. A notification tells you the port and the address.
2. Scan the QR code on the TV with your phone. Or type the address into a browser and enter the PIN from the same page.

<p align="center">
  <img width="800" alt="Settings > Remote Menu on the TV, with the QR code" src="./Pics/remote_menu_tv.jpg" />
</p>
<p align="center">
  <img width="800" alt="The Remote Menu on a phone: main menu, Player page and picking an option" src="./Pics/remote_menu_phone.jpg" />
</p>

- Tap a row to press it, tap a value to pick from all options, hold a row to select it without pressing it. The buttons at the bottom do the rest: make it a favorite, give it a hotkey, and what else the row offers.
- A menu opened on the phone stays off the TV, and the controller keeps playing. **TV** shows it there as well.
- **Port** (default 8080) and **New PIN** can be changed while it is off. **Start With The Game** starts it by itself. **Settings → Save Config** keeps all three.
- Everyone in your network who knows the PIN can use the menu. Do not forward the port to the internet.

### Hotkeys

**Open Menu** is always the first row: the buttons that open and close the menu, R3 + D-Pad Right at first.
Set others the same way as for a hotkey (steps 2 and 3 below).

- As long as not all of its buttons are set, the old ones keep working, so you cannot lock yourself out.
- **Square** on the row brings back R3 + D-Pad Right.
- **Settings → Save Config** keeps the new buttons after a restart.
- If you forget them, delete `/data/ColtMenu/Shortcuts.txt` and restart the game. This also deletes the favorites, sets and hotkeys.
- Buttons that do something in the menu, such as X, still do that when you press them first to close it.

All other rows use something of the menu without opening it, by pressing 2, 3 or 4 buttons together.

1. Hold **Triangle** on any row. It is added to **Settings → Hotkeys**, still without buttons. Holding Triangle again on that row takes you there.
2. On the Hotkeys page, **Left / Right** picks 2, 3 or 4 buttons. Buttons you already set are kept.
3. Press **X**, then press the buttons one after another or together. Only the missing ones are asked for; on a complete hotkey you set all of them again. After 5 seconds without a button everything stays as it was. A stick counts as a button too: push it in the direction you want. Until you are done and have let go of everything, the game gets no input at all, so nobody walks, aims or looks around.
4. Close the menu and press the buttons together.

- Toggles switch on and off, actions run, and submenus open right there. An option does what X does on it, such as spawning the chosen model; a setting without that goes to its next value. A message names what happened, such as `God Mode (Horse): ENABLED`.
- Hotkeys cannot get in each other's way: buttons that are already used, that are part of another hotkey, or that open the menu are refused, and you are told which one it is.
- A hotkey only works when exactly its buttons are held, while the menu, the pause menu and the keyboard are closed. The game does not react to these buttons until you let go of them.
- You can keep one button held and press the other again and again: the hotkey goes off every time. With R3 held you can also go straight on to another hotkey with R3.
- **R3** on a hotkey takes you to its row in the menu, **Circle** brings you back to Hotkeys.
- A small golden controller on the left marks every row with a finished hotkey, in the menu and in Favorites.
- All buttons work except Options, PS and Create / Share. **Square** twice removes a hotkey. Up to 64 hotkeys.
- Both sticks work in eight directions: up, down, left, right and the four diagonals. An L or R with an arrow shows which stick and where to push it.
  - A hotkey needs at least one real button, otherwise walking would set it off. Each stick can be in it once.
  - A stick that is part of the hotkey does not move you or the camera until you let go of it. Hotkeys without a stick work while you walk and look around.
- **Settings → Save Config** keeps them after a restart, together with the favorites.
- The rows that cannot be a favorite cannot have a hotkey either.

### 15. Credits

Who made the menu, how to reach them and how to support them.
</details>

---

<details>
<summary><strong>Configuration & Log</strong></summary>

| File          | Location                      |
| ------------- | ----------------------------- |
| Configuration | `/data/ColtMenu/ColtMenu.ini` |
| Log           | `/data/ColtMenu/ColtMenu.log` |
| Saved Positions | `/data/ColtMenu/SavedPositions.txt` |
| Saved Outfits | `/data/ColtMenu/Outfits.txt` |
| Online weapons on or off | `/data/ColtMenu/OnlineWeapons.txt` |
| Favorites, sets, hotkeys, Open Menu buttons | `/data/ColtMenu/Shortcuts.txt` |

Use **Settings → Save Config** to save supported settings, all favorites, sets and hotkeys (with the buttons of Open Menu). Saved
positions and outfits are written right away. The data directory
must be writable. Saved are the player, weapon, horse and wagon toggles (with the Super
Run, Swim and Jump levels and the Tuberculosis Mode blinking), the weather,
time and date settings, the menu and toast positions, the spawner settings (with
Apply To All and Sort By for spawned peds and objects, the animals' Gender, the Move and Rotate Step,
Place By Hand, Follow and Origin),
Lock Honor, the train settings (train, direction, off-track, junction control,
max speed, acceleration), the No-Clip speed, the balloon settings, the camera settings
(not the Free Cam, view or flight itself, and not the Speed Of Time), the animation,
emote and speech options, the inspector radius and Apply To All, the
inventory amount and Infinite Consumables.

If the menu does not open or something does not work, please attach `ColtMenu.log` to your issue. It shows how far
the menu got: whether it runs in the game, found the player, saw the buttons and was opened.
</details>
