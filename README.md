# ColorSequencer - A Daily Color Puzzle Game

Welcome to ColorSequencer! Your goal is to guess the secret hex color code in 6 attempts.

## How to Play

1.  **Enter a Guess**: You can enter a color guess in three ways:
    *   Type a 6-digit hex code (e.g., `#FF5733`) into the text input.
    *   Use the RGB sliders to visually mix a color.
    *   Click the color swatch to use your browser's native color picker.

2.  **Submit**: Press the "Guess" button or hit Enter to submit your color.

3.  **Analyze Feedback**: After each guess, you'll see feedback for the Red (R), Green (G), and Blue (B) components of the color.
    *   **Color Zones**: Each bar's color tells you how close you are.
        *   **Green**: Very close (0-15 units away)
        *   **Yellow**: Close (16-50 units away)
        *   **Orange**: Far (51-100 units away)
        *   **Red**: Very far (100+ units away)
    *   **Arrows**: An arrow shows if your guess for that component was too high (`↓`) or too low (`↑`).
    *   **Difference**: The number shows the exact numerical difference between your guess and the target for that component.

4.  **Win or Lose**:
    *   You win if you guess the exact color within 6 tries.
    *   You lose if you run out of attempts. The correct color will be revealed.

A new puzzle is available every day!

## Difficulty Modes

-   **Easy**: The target color's R, G, and B values are all multiples of 16 (e.g., #10, #20, #FF). This significantly reduces the number of possible colors.
-   **Normal**: The default mode. Any valid hex color can be the target.
-   **Hard**: Once you get a component into the **green zone**, all your future guesses *must* keep that component in the green zone.
-   **Expert**: No directional arrows (`↑` `↓`) are shown. You only get the color zones and difference numbers.

## Pro Tips

-   A good starting guess is middle gray (`#808080`) to see which direction each component leans.
-   Try to isolate one component at a time. Get Red into the green zone, then focus on Green, then Blue.
-   Pay attention to the numerical difference to fine-tune your next guess.

Good luck!
