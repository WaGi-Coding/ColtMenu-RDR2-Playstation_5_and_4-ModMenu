# **ColtMenu** - Red Dead Redemption 2 Mod Menu for Playstation 5 and Playstation 4

![Latest GitHub release](https://img.shields.io/github/v/release/WaGi-Coding/ColtMenu-RDR2-Playstation_5_and_4-ModMenu?label=latest%20release&style=for-the-badge)
![GitHub release downloads](https://img.shields.io/github/downloads/WaGi-Coding/ColtMenu-RDR2-Playstation_5_and_4-ModMenu/total?label=downloads&style=for-the-badge)
![GitHub stars](https://img.shields.io/github/stars/WaGi-Coding/ColtMenu-RDR2-Playstation_5_and_4-ModMenu?style=social)


<p align="center">
  <a href="https://github.com/WaGi-Coding/ColtMenu-RDR2-Playstation_5_and_4-ModMenu/releases/"><img alt="Download" src="https://i.imgur.com/IMSXFnA.png"/></a>
</p>

**Red Dead Redemption 2** Story-Mode Mod-Menu for **PS5** as standalone loader payload or as nexHEN plugin & **PS4** as GoldHEN plugin.

Supports game version **1.32**: `CUSA08519` (EU) and `CUSA03041` (US).

<p align="center">
  <img alt="ColtMenu Preview" src="./ColtMenu_Hero.jpeg" />
</p>

https://github.com/user-attachments/assets/1cf0d14a-e608-4fe3-b35a-8e190ccd7887

## Installation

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
4. Start the game and open the menu with **R3 + D-Pad Right**.

Tested on PS5 FW 13.60 (CUSA08519, v1.32).

</details>

</blockquote>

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
Tested on PS4 FW 12.00 (CUSA08519, v1.32).

</blockquote>

</details>

---
<details>
<summary><strong>Controls</strong></summary>

| Input | Action |
|---|---|
| R3 + D-Pad Right | Open or close the menu |
| D-Pad Up / Down | Navigate |
| D-Pad Left / Right | Change a value |
| X | Select or apply |
| Circle | Go back or close the menu |
| Square | Remove the highlighted clothing or facial-hair part |

The menu remembers the current page and selection when closed. In clothing
and facial-hair selectors, use Left/Right to choose a component and X to apply it.
</details>

---

<details>
<summary><strong>Menu</strong></summary>
Main menu entries are listed in their in-game order. Toggles keep their state
until switched off; actions run once.

### 1. Player

| Feature | Type | Description |
|---|---|---|
| God Mode | Toggle | Invincible player |
| Unlimited Stamina | Toggle | Stamina never drains |
| Overpowered Cores | Toggle | Keeps the cores at maximum |
| Unlimited Deadeye | Toggle | Deadeye never drains |
| Never Wanted | Toggle | No bounty or wanted level |
| Slow Motion | Toggle | Slows down the game |
| Player Ignore | Toggle | NPCs ignore the player |
| Invisibility | Toggle | Hides the player |
| Remove Satchel | Toggle | Hides the satchel |
| Super Run / Super Swim / Super Jump | Toggle | Faster running and swimming, higher jumps |
| No-Clip | Submenu | Toggle No-Clip and choose its speed |
| Honor | Submenu | Apply a chosen honor value, **Honor Max**, **Honor Min**, **Honor 0** |
| Outfits | Submenu | See [Outfits](#outfits) |
| Clean Player | Action | Removes dirt and blood |
| Suicide | Action | Kills the player |

### Outfits

| Feature | Description |
|---|---|
| The Wittemore (High / Low Honor) | Equips the blue or red Wittemore suit |
| Custom Clothing | Pick a component per category (hats, hair, coats, shirts, vests, pants, boots, gloves, neckties, neckwear, suspenders, spats, chaps, accessories, belts, gunbelts, badges, cloaks, satchels, spurs, holsters, masks) with Left/Right and apply it with X. Use **Apply All Clothing** to wear the whole selection. Press **Square** to remove the part of the highlighted category. |
| Beard & Face Hair | Select chin beards, chops and mustaches, apply them with X or **Apply all Facial Hair**, remove them with **Square**, or use **Shave Clean** |

Clothing and facial-hair entries show their in-game names.

### 2. Weapon Options

| Feature | Type | Description |
|---|---|---|
| Infinite Ammo | Toggle | Ammunition never runs out |
| One Hit Kill | Toggle | Every hit kills |
| Give All Weapons / Take All Weapons | Action | Add or remove every weapon |
| Give All Ammo | Action | Fills the ammunition of all weapons |
| Give All Weapons To Horse | Action | Gives the horse every weapon |
| Equip Semi-Auto / Equip Best Weapons | Action | Equips the weapons from the preset |
| Dual Wield: Enable / Disable | Action | Switches dual wielding |
| Max Upgrade All Weapons | Action | Applies the best upgrades |

### 3. Horse

| Feature | Type | Description |
|---|---|---|
| God Mode | Toggle | Invincible horse |
| Unlimited Stamina | Toggle | Horse stamina never drains |
| Invisibility | Toggle | Hides the horse |
| Super Run | Toggle | Faster horse |
| Never Fall Off | Toggle | You cannot be thrown off |
| Speed Display | Option | Off, MPH or KM/H |
| Get On Horse | Action | Mounts your horse |
| Bring Horse To Me | Action | Calls the horse to you |
| Claim Horse | Action | Makes the nearby horse yours |
| Max. Bonding Level | Action | Maximum bonding |
| Upgrade Saddle & Tack | Action | Opens the tack upgrade |

### 4. Wagon

| Feature | Type | Description |
|---|---|---|
| Flip Upright | Action | Turns the wagon upright |
| Repair | Action | Repairs the wagon |
| Get In | Action | Enter the driver seat |
| Bring Wagon To Me | Action | Moves the wagon next to you |
| Make Indestructible | Action | Wagon cannot be damaged |
| Keep Horses Hitched | Action | Keeps the team attached |
| Horses God Mode | Action | Invincible team |
| Speed Display | Option | Off, MPH or KM/H |
| Super Run, Never Fall Off | Toggle | Same as in Horse |
| No-Clip | Submenu | Same as in Player |

### 5. Teleport

| Entry | Contents |
|---|---|
| Teleport to Waypoint | Moves you to the map waypoint |
| Towns | Town list |
| Landmarks | Landmark list |
| Shops | **General Stores**, **Gunsmiths**, **Doctors** |
| Saloons | Saloon list |

### 6. Model Changer

Choose a ped model from the categorized lists, then select **Change Model**.
Weapons, equipped slots and ammunition captured from Arthur are also restored
when switching from an animal to a human model. **Reset To Arthur** attempts to
restore Arthur's captured appearance and weapons. These backups only last until
restart and do not capture individual weapon customizations or duplicate weapon
instances. If restoration is incomplete, retry **Reset To Arthur**. Back up your
save before using this
feature and reload it without saving if weapons disappear. The model change also
updates the story's player state.
Some models may not be usable as player models. Dismount, leave vehicles and
disable No-Clip and Naked before changing models. Bird control contexts are
enabled while the menu is closed and No-Clip and teleport are inactive.

### 7. Animations

| Feature | Description |
|---|---|
| Stop All Animations | Ends the running animation |
| Loop Animations | Toggle: animations repeat until stopped |
| Walk Style | Normal, Weak, Injured, Injured Leg, Very Drunk, Sad, Depressed; X applies |
| Arthur's tuberculosis | Cough, Hard Cough, Standing Cough, Coughing Fit, Cough & Fall Off Horse (Left/Right), Collapse, Steady Yourself (Left/Right), Stumble & Collapse, Fall To The Ground, Lie On The Ground, Climb Uphill Coughing, Pass Out On Horse, Weary On Horse, Sick Idle, Freezing Collapse |
| General | Hacking Cough, Coughing, Sick (Hosea), Sick & Dying, Warm Hands, Drunk Dancing |

Press X on an animation to play it. The first time, the animation is loaded and
starts on its own a moment later. Cough and Hard Cough only move the upper body, so
you can keep walking or riding. The other animations take over the whole body. The
same **Animations** submenu is in **Spawned Peds** and in the Inspector's **Actions**;
there it animates the selected peds. Walk Style is only in this menu and applies to
the player.

### 8. Spawner

| Menu | Feature | Description |
|---|---|---|
| **Peds** | Group / Model | Choose a group and a model |
| | Spawn As Enemy, Freeze In Place | Toggles applied to new peds |
| | Spawn | Spawns the selected ped |
| | Legendary Animals | Spawn **Legendary Boar** or **Tatanka Bison** |
| | Spawned Peds | Select a ped, delete it or delete all, then open **Animations** or run an action: Follow Me, Attack Me, Bring To Me, Give Revolver, Stop What They Are Doing, Fight For Me, Run From Me, Hands Up, Wander Off, Double Speed, Invisible, Visible, Heal, Bring Back To Life, God Mode, Make Mortal, Ragdoll, Set On Fire, Kill, Freeze, Unfreeze |
| **Wagons & Boats** | Model / Spawn | Choose a model and spawn it |
| | Spawned Wagons | Select, delete or delete all listed |
| **Objects** | Spawn Frozen | Toggle: new objects do not move after surface placement |
| | Trigger Physics On Spawn | Toggle: new unfrozen objects drop at once |
| | Containers, Camp, Furniture, Food, Outdoors, Other | Object categories, sorted by label |
| | Spawned Objects | Select, delete or delete all listed; per object **Freeze** toggle, **Trigger Physics** action, and **POS X/Y/Z** and **ROT X/Y/Z** editing |


Object spawning attempts to place objects on the surface below before applying
Freeze or Physics. If placement fails, a warning is shown and the object's
position can be adjusted in **Spawned Objects**. Capacity is limited per type.

### 9. Inspector

Select peds around you and run the Spawned Peds actions on them.

| Feature | Description |
|---|---|
| Apply To All | Toggle: actions target every listed ped instead of the selection |
| Radius (m) | 1 m to 150 m |
| Filter | **All** (replaces the categories), **Law / Bounty**, **Gang**, **Civilians**, **Animals**, **Mounted**, **Deselect Dead Peds** (off by default), **Exclude Player Horse** |
| Actions | **Animations** and the Spawned Peds action list, applied to the targets |
| Deselect All | Clears the selection |
| Ped list | Nearby peds as `(7m) Name`, sorted live by distance; X selects or deselects. Peds that leave the radius or filter are deselected |

Selected peds show a blue arrow above their head, the ped under the cursor a red one.
With Apply To All every listed ped is marked blue.

The game's nearby-ped scan only returns living peds, so corpses cannot be found by
scanning. A ped that is already in the list stays listed when it dies, so you can still
act on it, for example with **Bring Back To Life**. Turn on **Deselect Dead Peds** to
drop peds from the list and the selection as soon as they die.

### 10. Money

| Feature | Description |
|---|---|
| Add Money / Remove Money | Select an amount and add or remove it |

### 11. Weather & Time

| Feature | Type | Description |
|---|---|---|
| Date and time display | Info | Shows the in-game date and time |
| Weather + Apply Weather | Option / Action | Sets the weather |
| Lock Weather | Toggle | Keeps the current weather |
| Time + Apply Time | Option / Action | Sets the time |
| Freeze Time | Toggle | Stops the clock |
| Date + Apply Date | Option / Action | Sets the date (1890–1920) |

### 12. Misc.

| Feature | Type | Description |
|---|---|---|
| Reveal Map (Remove Fog of War) | Action | Uncovers the whole map |
| Naked | Toggle | Removes Arthur's clothing |

### 13. Settings

| Feature | Type | Description |
|---|---|---|
| Menu Position / Toast Position | Option | Where the menu and notifications appear |
| Save Config | Action | Writes the settings to the ini file |
| Load Config | Action | Reloads the settings from the ini file |
| Delete Config | Action | Deletes the ini file |
</details>

---

<details>
<summary><strong>Configuration & Log</strong></summary>

| File | Location |
|---|---|
| Configuration | `/data/ColtMenu/ColtMenu.ini` |
| Log | `/data/ColtMenu/ColtMenu.log` |

Use **Settings → Save Config** to save supported settings. The data directory
must be writable.
</details>
