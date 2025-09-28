# TURTLE 
We will build browser based game similar to Wordle, where the player will try to guess a 5-letter word.

## The overall game loop
1. The game secret select a random five letter word from a list of approved words.
2. The player enters a five letter "guess" word.
3. The game compares the player's word with the secret word and colors each entered letter according to whether they are in the secret word.
4. If the entered word was the same as the secret word, the player has won!
5. If not, they player tries again - using the information they got from the colors in the previous guesses.
6. If the player enters a sixth word that is not the correct one, the player as lost.

## Logic for coloring letters in a guess word
The game compares the player input with the secret word. Each letter in the newly entered row is now colored based on the rules below.

**There are three colors**
1. Green: Correctly placed letter.
2. Orange: Letter is in the secret word, but not correctly placed
3. Black: Letter is not in the secret word.

**Steps**
1. *Important:* Each letter in the secret word can only be matched once! So the following steps must be done in order.
2. Start by finding letters that are in the secret word *and* in the correct location. These are colored **green**.
3. Then find letters that are in the secret word, but not in the same place. These are colored **orange**.
4. The remaning letters are not in the secret word and are colored **black**.

### Special cases with duplicate letters
Both the secret word and the player entry may have the same letter more than once (e.g. TOTEM has two Ts).

*Remember that each letter in the secret word can only be matched once!*

Using T as an example. If the guess has more Ts than the secret, any surplus Ts are colored grey.


**Examples**
The last column uses 
- G: Green
- O: Orange
- B: Black

| SECRET WORD | GUESS | COLORS IN GUESS
| - | - | - |
TOTEM | TITTE | G B G B O
TITTE | TOTEM | G B G O B
TITTE | TITTE | G G G G G 

# The game screen

## Play area
- The play area has a field with 6 rows of 5 squares. Each square has a black border and white background.
- Each square can contain a letter (it is one-letter input field). When the player input a letter in a square, the next square should automatically be active, so I do not need to click each square.
- Only the currently active row can be edited.
- When all five letters have been entered, I can press Enter to commit to word to the game, where after the above game logic happens.

See below image as an example.
![Play Area](images/playing_field_example.png)

## Below area
Below the play area is a visual representation of a keyboard. Each letter in the keyboard is also colored according combied results of the rows above.
- If the letter is green in the latest guess color it green here as well.
- If the letter is orange in the latest guess, color it orange here as well.
- The remaning letters are colored black if they have been in any guess.

They keyboard can also be used to actually enter lettes into the rows above. I Backspace and Return key is also present that can delete the current selected letter and commit the word (if five letters has been entered).

See the below image as an example.

![Example](images/keyboard_example.png.jpg)

# Technical implementation
- Implement as a single page index.html using javascript.
- It must be possible to select a square in the current row using either the mouse or tab / shift-tab and then enter / override the letter there. This allows me to enter letters that I know to be true before I start guessing the other letters.
- I can also navigate left and right between the squares using the left and right arrow keys.
- 