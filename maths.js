/* YEAR 9 MATHS QUESTION BANK, with stretch for a high-attaining student
   Laid out exactly like questions.js:  level | question | right answer | wrong | wrong | wrong | why
   Covers the key stage 3 programme of study and typical Year 9 Higher topics. The questions are original, and each numerical answer was checked by calculation.
   Topic names here must be different from the ones in questions.js and carol.js. */
const MATHS = {
  mnum: {
    name: 'Number and powers',
    rows: `
e|Write 84 as a product of its prime factors.|2² × 3 × 7|2 × 6 × 7|4 × 3 × 7|2² × 21|Every factor must be prime. 4, 6 and 21 are not prime, so they have to be split further.
e|What is the highest common factor of 36 and 60?|12|6|18|180|36 = 2² × 3² and 60 = 2² × 3 × 5. They share 2² × 3 = 12.
e|What is the lowest common multiple of 12 and 18?|36|6|72|216|Multiples of 18 are 18, 36, … and 36 is the first that 12 also divides into.
e|What is the value of 2⁵?|32|10|25|64|2 × 2 × 2 × 2 × 2 = 32. The power tells you how many 2s to multiply.
e|Work this out. // −3 − (−8)|5|−11|11|−5|Subtracting a negative is the same as adding, so this is −3 + 8 = 5.
e|Write 45,000 in standard form.|4.5 × 10⁴|45 × 10³|4.5 × 10³|4.5 × 10⁵|The first number must be at least 1 and less than 10, and 4.5 × 10,000 = 45,000.
e|Work this out. // 3/4 ÷ 1/2|3/2|3/8|2/3|5/4|Dividing by 1/2 is the same as multiplying by 2, so 3/4 × 2 = 6/4 = 3/2.
e|Round 0.04862 to 2 significant figures.|0.049|0.05|0.0486|0.48|The first significant figure is the 4. The next digit after 48 is a 6, so 48 rounds up to 49.
e|Simplify 3⁴ × 3⁵.|3⁹|3²⁰|9⁹|6⁹|When you multiply powers of the same number, add the powers: 4 + 5 = 9.
e|What is the value of 7⁰?|1|0|7|70|Any number except zero to the power 0 is 1. For example, 7² ÷ 7² = 7⁰, and it must equal 1.
e|What is the cube root of 64?|4|8|16|32|4 × 4 × 4 = 64. The square root of 64 is 8, which is a common mix-up.
e|Work this out. // 5 + 3 × 2²|17|32|41|29|Powers first, then multiplication, then addition: 5 + 3 × 4 = 5 + 12 = 17.
m|What is the value of 2⁻³?|1/8|−8|−6|1/6|A negative power means one over the positive power, so 2⁻³ = 1/2³ = 1/8.
m|Write (2³)⁴ as a single power of 2.|2¹²|2⁷|2¹⁰|2⁸|For a power of a power, multiply the powers: 3 × 4 = 12.
m|Work this out in standard form. // (3 × 10⁵) × (4 × 10⁻²)|1.2 × 10⁴|1.2 × 10³|1.2 × 10⁷|1.2 × 10⁸|3 × 4 = 12 and 10⁵ × 10⁻² = 10³. Then 12 × 10³ = 1.2 × 10⁴.
m|Between which two whole numbers does √70 lie?|8 and 9|7 and 8|9 and 10|34 and 36|8² = 64 and 9² = 81, and 70 is between them.
m|Work this out. // 2 1/3 × 1 1/2|7/2|13/6|14/9|17/6|Change to improper fractions first: 7/3 × 3/2 = 21/6 = 7/2, which is 3 1/2.
m|A length is 8.4 cm, correct to 1 decimal place. What is the smallest it could be?|8.35 cm|8.3 cm|8.39 cm|8.45 cm|Halfway between 8.3 and 8.4 is 8.35, and it rounds up to 8.4.
m|Write 0.777… as a fraction.|7/9|7/10|77/100|7/11|If x = 0.777… then 10x = 7.777…, so 9x = 7 and x = 7/9.
m|Simplify √50.|5√2|25√2|2√5|10√5|50 = 25 × 2, and √25 = 5, so √50 = 5√2.
m|How many factors does 72 have?|12|6|8|10|72 = 2³ × 3², so it has (3 + 1) × (2 + 1) = 12 factors.
m|Which of these is the largest?|3³|2⁴|5²|√400|3³ = 27, 2⁴ = 16, 5² = 25 and √400 = 20.
m|Work this out. // 0.3 ÷ 0.06|5|0.5|0.05|50|Multiply both numbers by 100 to get 30 ÷ 6 = 5.
m|What is the smallest whole number you can multiply 60 by to get a square number?|15|2|6|30|60 = 2² × 3 × 5. The 3 and the 5 need partners, so multiply by 3 × 5 to get 900 = 30².
h|Write 27² × 9 as a single power of 3.|3⁸|3⁷|3¹²|3⁵|27 = 3³ so 27² = 3⁶, and 9 = 3². Adding the powers gives 3⁸.
h|Work this out. // √12 × √3|6|√15|36|12|√12 × √3 = √36 = 6. You multiply the numbers under the roots.
h|What is the last digit of 3¹⁰⁰?|1|3|7|9|The last digits repeat 3, 9, 7, 1. Since 100 is a multiple of 4, the last digit is 1.
h|25! means 25 × 24 × 23 × … × 1. How many zeros are at the end of 25!?|6|5|2|10|Each zero needs a factor of 5 and a 2. There are 5 multiples of 5, and 25 has an extra 5, which makes 6.
h|Write 0.181818… as a fraction in its simplest form.|2/11|9/50|1/18|2/9|If x = 0.1818… then 100x − x = 18, so x = 18/99 = 2/11.
h|Simplify √75 − √27.|2√3|8√3|4√3|3√2|√75 = 5√3 and √27 = 3√3, so the difference is 2√3.
h|Two numbers have a highest common factor of 6 and a lowest common multiple of 72. One number is 18. What is the other?|24|12|36|4|The product of two numbers equals HCF × LCM. So the other is 6 × 72 ÷ 18 = 24.
h|A rectangle measures 6 cm by 4 cm, each to the nearest centimetre. What is the smallest its area could be?|19.25 cm²|24 cm²|23.5 cm²|15 cm²|Use the lower bounds: 5.5 × 3.5 = 19.25.
h|Write 6/√3 without a root on the bottom.|2√3|3√2|6√3|√2|Multiply top and bottom by √3 to get 6√3/3 = 2√3.
h|Which of these numbers is irrational?|√8|√49|0.333…|22/7|√8 = 2√2, which never ends or repeats. √49 = 7, 0.333… = 1/3, and 22/7 is already a fraction.
h|Write 2²⁰ + 2²⁰ as a single power of 2.|2²¹|2⁴⁰|2²²|2²⁰⁰|Two lots of 2²⁰ is 2 × 2²⁰ = 2²¹. You add powers only when you multiply.
h|Work this out in standard form. // (6 × 10⁻³) ÷ (1.5 × 10⁴)|4 × 10⁻⁷|4 × 10¹|4 × 10⁻¹|9 × 10⁻⁷|6 ÷ 1.5 = 4, and 10⁻³ ÷ 10⁴ = 10⁻⁷ because −3 − 4 = −7.
`,
  },
  malg: {
    name: 'Algebra',
    rows: `
e|Simplify 5a + 3b − 2a + b.|3a + 4b|7a + 4b|3a + 2b|7ab|Collect like terms: 5a − 2a = 3a, and 3b + b = 4b.
e|Expand 4(2x − 3).|8x − 12|8x − 3|6x − 7|8x + 12|Multiply both terms in the bracket by 4.
e|Factorise 6x + 9.|3(2x + 3)|3(2x + 9)|6(x + 3)|9(x + 1)|The highest common factor of 6 and 9 is 3. Check by expanding: 3 × 2x + 3 × 3.
e|Solve 3x + 7 = 22.|x = 5|x = 15|x = 8|x = 12|Subtract 7 to get 3x = 15, then divide by 3.
e|Find the value of a² − b when a = 3 and b = −2.|11|7|4|8|3² = 9, and 9 − (−2) = 9 + 2 = 11.
e|Simplify x³ × x⁴.|x⁷|x¹²|2x⁷|2x¹²|Add the powers when multiplying: 3 + 4 = 7.
e|Solve x/4 − 2 = 3.|x = 20|x = 4|x = 14|x = 10|Add 2 to get x/4 = 5, then multiply by 4.
e|Solve 5x − 4 = 2x + 11.|x = 5|x = 1|x = 3|x = 15|Take 2x from both sides to get 3x − 4 = 11, so 3x = 15.
e|Solve 2x − 1 > 9.|x > 5|x > 4|x < 5|x > 10|Add 1 to get 2x > 10, then divide by 2. The sign stays the same way round.
e|Which expression means ‘n more than double m’?|2m + n|2(m + n)|m² + n|2mn|Double m is 2m, and n more than that is 2m + n.
e|v = u + at. Find v when u = 4, a = 3 and t = 5.|19|35|12|27|Multiply first: 4 + 3 × 5 = 4 + 15 = 19.
e|Simplify 12y⁵ ÷ 3y².|4y³|4y⁷|9y³|4y¹⁰|12 ÷ 3 = 4, and subtract the powers: 5 − 2 = 3.
m|Expand and simplify (x + 3)(x − 5).|x² − 2x − 15|x² + 2x − 15|x² − 15|x² − 8x − 15|The four products are x², −5x, 3x and −15. The middle terms make −2x.
m|Factorise x² + 7x + 12.|(x + 3)(x + 4)|(x + 2)(x + 6)|(x + 1)(x + 12)|(x − 3)(x − 4)|You need two numbers that multiply to 12 and add to 7. They are 3 and 4.
m|Make t the subject of v = u + at.|t = (v − u)/a|t = v − u/a|t = (u − v)/a|t = a(v − u)|Subtract u from both sides, then divide everything by a.
m|Solve 4(x − 2) = 2x + 10.|x = 9|x = 1|x = 6|x = 3|Expand to get 4x − 8 = 2x + 10, so 2x = 18.
m|Factorise x² − 49.|(x + 7)(x − 7)|(x − 7)²|(x + 7)²|x(x − 49)|This is the difference of two squares: a² − b² = (a + b)(a − b).
m|Find x. // x + y = 10 and x − y = 4|7|3|6|14|Add the equations to get 2x = 14, so x = 7. Then y = 3.
m|Solve 5 − 2x ≤ 11.|x ≥ −3|x ≤ −3|x ≥ 3|x ≤ 3|−2x ≤ 6. Dividing by a negative number turns the sign round, so x ≥ −3.
m|A rectangle has sides of x cm and (x + 4) cm. Its perimeter is 32 cm. What is x?|6|14|7|8|x + x + 4 + x + x + 4 = 4x + 8 = 32, so 4x = 24.
m|Simplify (3x²)³.|27x⁶|9x⁶|27x⁵|3x⁶|Cube the 3 to get 27, and multiply the powers of x: 2 × 3 = 6.
m|Solve (2x + 1)/3 = 5.|x = 7|x = 8|x = 2|x = 14|Multiply by 3 to get 2x + 1 = 15, so 2x = 14.
m|Solve x² − 5x + 6 = 0.|x = 2 or x = 3|x = −2 or x = −3|x = 1 or x = 6|x = −1 or x = 6|It factorises to (x − 2)(x − 3) = 0, so one bracket must be zero.
m|Expand (x − 4)².|x² − 8x + 16|x² − 16|x² + 16|x² − 8x − 16|(x − 4)(x − 4) gives x² − 4x − 4x + 16. Do not forget the middle term.
h|Factorise 2x² + 7x + 3.|(2x + 1)(x + 3)|(2x + 3)(x + 1)|(2x + 7)(x + 3)|2(x + 1)(x + 3)|Check by expanding: 2x² + 6x + x + 3 = 2x² + 7x + 3.
h|a + b = 7 and ab = 10. What is a² + b²?|29|49|39|69|(a + b)² = a² + 2ab + b², so a² + b² = 49 − 20 = 29.
h|Simplify (x² − 9)/(x + 3).|x − 3|x + 3|x − 9|x² − 3|x² − 9 = (x + 3)(x − 3), and the (x + 3) cancels.
h|What is x + y? // 2x + 3y = 13 and 5x − y = 7|5|1|6|7|From the second equation y = 5x − 7. Substituting gives 17x = 34, so x = 2 and y = 3.
h|Make x the subject of y = (x + 3)/(x − 1).|x = (y + 3)/(y − 1)|x = (y − 3)/(y + 1)|x = y + 4|x = (3 − y)/(y + 1)|Multiply out to get xy − y = x + 3. Collect the x terms: x(y − 1) = y + 3.
h|Work this out without a calculator. // 101² − 99²|400|4|200|2|Use the difference of two squares: (101 + 99)(101 − 99) = 200 × 2.
h|n is a whole number. What kind of number is (n + 1)² − n² every time?|Odd|Even|Prime|Square|(n + 1)² − n² = 2n + 1, which is always odd. When n = 4 it is 9, so it is not always prime.
h|Solve x² = 3x.|x = 0 or x = 3|x = 3 only|x = −3 or x = 3|x = 0 only|Rearrange to x² − 3x = 0, so x(x − 3) = 0. Dividing by x would lose the answer 0.
h|x + 1/x = 3. What is x² + 1/x²?|7|9|11|6|Square both sides: x² + 2 + 1/x² = 9, so the answer is 9 − 2 = 7.
h|Write 1/x + 1/y as a single fraction.|(x + y)/(xy)|2/(x + y)|1/(x + y)|2/(xy)|Use xy as the common denominator: y/xy + x/xy.
h|What is the smallest value that x² + 6x + 10 can take?|1|10|−3|4|x² + 6x + 10 = (x + 3)² + 1. A square is never negative, so the smallest value is 1.
h|The sum of any three consecutive even numbers always divides exactly by which number?|6|4|5|12|If the middle number is 2n, the sum is (2n − 2) + 2n + (2n + 2) = 6n.
`,
  },
  mseq: {
    name: 'Sequences and graphs',
    rows: `
e|What comes next? // 5, 8, 11, 14, …|17|16|18|20|The sequence goes up by 3 each time.
e|What is the nth term? // 4, 7, 10, 13, …|3n + 1|n + 3|4n|3n + 4|It goes up in 3s, so start with 3n. The first term is 4, which is 3 × 1 + 1.
e|What is the gradient of the line y = 4x − 3?|4|−3|3|1|In y = mx + c, the gradient is m, the number multiplying x.
e|Where does the line y = 2x + 5 cross the y-axis?|(0, 5)|(5, 0)|(0, 2)|(2, 5)|On the y-axis x is 0, so y = 2 × 0 + 5 = 5.
e|The nth term of a sequence is 5n − 2. What is the 10th term?|48|50|52|33|5 × 10 − 2 = 48.
e|What comes next? // 3, 6, 12, 24, …|48|36|30|27|Each term is double the one before, so it is a geometric sequence.
e|Which point lies on the line y = 3x − 1?|(2, 5)|(5, 2)|(1, 3)|(0, 1)|When x = 2, y = 3 × 2 − 1 = 5.
e|What does the line x = 4 look like?|Vertical|Horizontal|Sloping up|Sloping down|Every point on it has an x-coordinate of 4, whatever y is, so it goes straight up and down.
e|What is the midpoint of (2, 3) and (8, 7)?|(5, 5)|(6, 4)|(10, 10)|(3, 2)|Find the mean of each coordinate: (2 + 8) ÷ 2 = 5 and (3 + 7) ÷ 2 = 5.
e|What comes next? // 1, 1, 2, 3, 5, 8, …|13|11|10|16|In the Fibonacci sequence each term is the sum of the two before it: 5 + 8 = 13.
e|Which of these lines is the steepest?|y = 5x + 1|y = 2x + 9|y = x + 20|y = 3x|The gradient is the number in front of x, and 5 is the largest.
e|What are the first three terms of the sequence with nth term n² + 1?|2, 5, 10|1, 4, 9|2, 4, 6|3, 5, 7|Substitute 1, 2 and 3: 1 + 1, 4 + 1 and 9 + 1.
m|What is the gradient of the line through (1, 2) and (4, 11)?|3|1/3|9|4|Gradient = change in y ÷ change in x = 9 ÷ 3 = 3.
m|Which line is parallel to y = 2x + 7?|y = 2x − 1|y = −2x + 7|y = 7x + 2|y = x/2 + 7|Parallel lines have the same gradient, which here is 2.
m|What is the nth term? // 20, 17, 14, 11, …|23 − 3n|20 − 3n|3n + 17|17 − 3n|It goes down in 3s, so it has −3n. When n = 1 the term is 20, so you need 23.
m|What is the gradient of the line 3x + y = 8?|−3|3|8|−8|Rearrange to y = 8 − 3x. The number multiplying x is −3.
m|The nth term of a sequence is 7n + 2. Where does 100 appear in it?|14th term|12th term|16th term|It does not appear|Solve 7n + 2 = 100. This gives 7n = 98, so n = 14.
m|Which line has a gradient of 3 and passes through (0, −4)?|y = 3x − 4|y = −4x + 3|y = 3x + 4|y = 4x − 3|In y = mx + c, m is the gradient and c is where the line crosses the y-axis.
m|What shape is the graph of y = x²?|A U-shaped curve|A straight line|A circle|Two separate curves|It is a parabola. Squaring makes negative and positive x give the same y, so it is symmetrical.
m|What is y when x = −2? // y = x² − 3x|10|−2|2|−10|(−2)² = 4, and −3 × −2 = +6, so y = 10.
m|Where does the line y = 2x − 6 cross the x-axis?|(3, 0)|(−6, 0)|(0, −6)|(−3, 0)|On the x-axis y is 0. Solve 2x − 6 = 0 to get x = 3.
m|What is the common ratio of this sequence? // 80, 40, 20, 10, …|1/2|2|−40|1/4|Each term is multiplied by 1/2 to get the next one.
m|What does a flat, horizontal part of a distance–time graph mean?|The object is not moving|The speed is steady but not zero|The object is speeding up|The object is going back|The distance does not change as time passes, so the object is still.
m|Where do these lines cross? // y = x + 1 and y = 7 − x|(3, 4)|(4, 3)|(2, 3)|(1, 7)|Set them equal: x + 1 = 7 − x, so 2x = 6. Then x = 3 and y = 4.
h|What is the nth term? // 3, 8, 15, 24, 35, …|n² + 2n|n² + 2|2n² + 1|5n − 2|The second difference is 2, so it starts with n². Taking away n² leaves 2, 4, 6, …, which is 2n.
h|Which line is perpendicular to y = 2x + 1?|y = −x/2 + 4|y = −2x + 4|y = x/2 + 4|y = 2x − 4|The gradients of perpendicular lines multiply to make −1, and 2 × −1/2 = −1.
h|What is the equation of the line through (2, 1) and (6, 9)?|y = 2x − 3|y = 2x + 1|y = x/2|y = 3x − 5|The gradient is 8 ÷ 4 = 2. Substituting (2, 1) into y = 2x + c gives c = −3.
h|What is the sum of the first 20 odd numbers?|400|200|380|420|The sum of the first n odd numbers is always n², and 20² = 400.
h|Work this out. // 1 + 2 + 3 + … + 100|5,050|5,000|10,100|5,500|Pair them up: 1 + 100, 2 + 99 and so on. That is 50 pairs of 101.
h|What is the lowest point on the graph of y = (x − 2)² + 3?|(2, 3)|(−2, 3)|(3, 2)|(2, −3)|The square is smallest when it is 0, at x = 2. Then y = 3.
h|What is the distance from (1, 2) to (7, 10)?|10|14|8|12|The points are 6 across and 8 up, so by Pythagoras the distance is √(36 + 64) = 10.
h|In an arithmetic sequence the 3rd term is 11 and the 7th term is 27. What is the first term?|3|4|7|−1|Four steps add 16, so each step is 4. Going back two steps from 11 gives 3.
h|In a geometric sequence the 2nd term is 6 and the 5th term is 162. What is the first term?|2|3|1|18|Three steps multiply by 27, so the ratio is 3. Then 6 ÷ 3 = 2.
h|Where does the graph of y = x² − x − 6 cross the x-axis?|x = −2 and x = 3|x = 2 and x = −3|x = −1 and x = 6|x = 1 and x = −6|Factorise to (x + 2)(x − 3) = 0.
h|A row of 1 square takes 4 matchsticks, 2 joined squares take 7 and 3 take 10. How many squares can you make with 61 matchsticks?|20|15|21|19|n squares need 3n + 1 matchsticks. Solving 3n + 1 = 61 gives n = 20.
h|What is the area of the triangle made by the line 3x + 4y = 24 and the two axes?|24|48|12|14|The line crosses the axes at (8, 0) and (0, 6), so the area is 8 × 6 ÷ 2 = 24.
`,
  },
  mrat: {
    name: 'Ratio, percentages and rates',
    rows: `
e|Write 18 : 24 in its simplest form.|3 : 4|9 : 12|4 : 3|6 : 8|Divide both parts by their highest common factor, 6.
e|£60 is shared in the ratio 2 : 3. How much is the larger share?|£36|£24|£40|£30|There are 5 parts worth £12 each, and 3 × £12 = £36.
e|What is 15% of 80?|12|15|8|20|10% is 8 and 5% is 4, so 15% is 12.
e|What do you multiply by to increase an amount by 8%?|1.08|1.8|0.08|0.92|100% + 8% = 108%, which is 1.08.
e|A car travels 150 miles in 3 hours. What is its average speed?|50 mph|45 mph|150 mph|75 mph|Speed = distance ÷ time = 150 ÷ 3.
e|5 pens cost £3.50. How much do 8 of these pens cost?|£5.60|£7.00|£6.50|£4.90|One pen costs 70p, and 8 × 70p = £5.60.
e|How many metres are there in 3.2 km?|3,200|320|32,000|32|There are 1,000 metres in a kilometre.
e|A £40 jumper is reduced by 20%. What is the new price?|£32|£20|£48|£38|20% of £40 is £8, and £40 − £8 = £32.
e|A map has a scale of 1 : 50,000. What real distance does 3 cm show?|1.5 km|15 km|150 m|6 km|3 × 50,000 = 150,000 cm = 1,500 m = 1.5 km.
e|What is 24 as a percentage of 60?|40%|24%|36%|60%|24/60 = 2/5 = 40%.
e|A recipe for 4 people uses 300 g of flour. How much is needed for 10 people?|750 g|600 g|900 g|1,200 g|One person needs 75 g, so 10 people need 750 g.
e|A stone has a mass of 60 g and a volume of 12 cm³. What is its density?|5 g/cm³|72 g/cm³|0.2 g/cm³|48 g/cm³|Density = mass ÷ volume = 60 ÷ 12.
m|After 20% off, a coat costs £48. What was the original price?|£60|£57.60|£68|£58|£48 is 80% of the original, so divide by 0.8. Adding 20% of £48 is a common mistake.
m|A price of £200 goes up by 10%, then the new price goes down by 10%. What is the final price?|£198|£200|£202|£180|£200 × 1.1 = £220, and £220 × 0.9 = £198. The 10% taken off is of a bigger amount.
m|6 builders take 10 days to do a job. How long would 4 builders take at the same rate?|15 days|12 days|20 days|7 days|The job needs 6 × 10 = 60 builder-days, and 60 ÷ 4 = 15.
m|Change 72 km/h into metres per second.|20 m/s|7.2 m/s|12 m/s|36 m/s|72,000 metres in 3,600 seconds is 20 metres each second.
m|a : b = 2 : 3 and b : c = 6 : 5. What is a : c?|4 : 5|2 : 5|5 : 4|1 : 3|Make b match: a : b = 4 : 6, so a : b : c = 4 : 6 : 5.
m|£500 earns simple interest at 4% a year. How much interest is earned in 3 years?|£60|£20|£62|£560|4% of £500 is £20 each year, and 3 × £20 = £60.
m|£1,000 is invested at 10% compound interest a year. What is it worth after 2 years?|£1,210|£1,200|£1,100|£1,020|£1,000 × 1.1 × 1.1 = £1,210. The second year's interest is worked out on £1,100.
m|y is directly proportional to x. When x = 6, y = 15. What is y when x = 10?|25|19|24|30|y is always 2.5 times x, and 2.5 × 10 = 25.
m|How many square centimetres are there in 2.5 m²?|25,000|250|2,500|250,000|1 m² is 100 cm × 100 cm = 10,000 cm², so 2.5 m² is 25,000 cm².
m|A score rises from 80 to 100. What is the percentage increase?|25%|20%|80%|125%|The change is 20, compared with the original 80: 20/80 = 25%.
m|The ratio of boys to girls in a club is 5 : 7. There are 8 more girls than boys. How many are in the club?|48|20|96|56|The 2 extra parts are worth 8, so one part is 4. There are 12 parts altogether.
m|Which pack is the best value?|6 rolls for £2.70|4 rolls for £1.92|10 rolls for £4.60|3 rolls for £1.47|The prices for one roll are 45p, 48p, 46p and 49p.
h|You drive 120 miles at 40 mph and return along the same road at 60 mph. What is your average speed for the whole trip?|48 mph|50 mph|52 mph|45 mph|The trip takes 3 + 2 = 5 hours for 240 miles. You spend longer at the slower speed, so it is not 50.
h|y is inversely proportional to x. When x = 5, y = 12. What is x when y = 20?|3|8|15|4|x × y is always 60, and 60 ÷ 20 = 3.
h|A price rises by 25%. What percentage cut takes it back to the start?|20%|25%|15%|30%|Suppose it goes from £100 to £125. The cut is £25 out of £125, which is 1/5.
h|A shape has an area of 8 cm². It is enlarged by scale factor 3. What is the new area?|72 cm²|24 cm²|216 cm²|11 cm²|Areas are multiplied by the square of the scale factor: 8 × 3² = 72.
h|3/5 of x is equal to 2/3 of y. What is x : y?|10 : 9|9 : 10|2 : 5|5 : 2|3x/5 = 2y/3, so 9x = 10y. That means x : y = 10 : 9.
h|A solid has a volume of 5 cm³. Every length is doubled. What is the new volume?|40 cm³|10 cm³|20 cm³|80 cm³|Volumes are multiplied by the cube of the scale factor: 5 × 2³ = 40.
h|One tap fills a bath in 3 hours. Another fills it in 6 hours. How long do both take together?|2 hours|4.5 hours|9 hours|1.5 hours|In one hour they fill 1/3 + 1/6 = 1/2 of the bath.
h|200 g of salt water is 10% salt. How much water must be added to make it 8% salt?|50 g|40 g|20 g|25 g|There is 20 g of salt. It is 8% of 250 g, so add 50 g of water.
h|A car worth £10,000 loses 20% of its value each year. What is it worth after 3 years?|£5,120|£4,000|£6,400|£5,000|Multiply by 0.8 three times: £8,000, £6,400, £5,120.
h|Amy is 3 times as old as Ben. In 10 years she will be twice as old as him. How old is Ben now?|10|5|20|15|If Ben is b, then 3b + 10 = 2(b + 10). This gives b = 10.
h|A train 120 m long travels at 20 m/s. How long does it take to pass completely through a 280 m tunnel?|20 seconds|14 seconds|6 seconds|8 seconds|The front must travel 280 + 120 = 400 m before the back is out.
h|x : y = 3 : 4 and x + 2y = 55. What is y?|20|15|25|5|Let x = 3k and y = 4k. Then 11k = 55, so k = 5 and y = 20.
`,
  },
  mgeo: {
    name: 'Shape, angles and Pythagoras',
    rows: `
e|Two angles of a triangle are 35° and 75°. What is the third?|70°|110°|80°|60°|The angles add up to 180°, and 180 − 35 − 75 = 70.
e|The two shorter sides of a right-angled triangle are 6 cm and 8 cm. How long is the longest side?|10 cm|14 cm|100 cm|12 cm|By Pythagoras, 6² + 8² = 36 + 64 = 100, and √100 = 10.
e|A triangle has a base of 10 cm and a height of 7 cm. What is its area?|35 cm²|70 cm²|17 cm²|24 cm²|Area = 1/2 × base × height = 1/2 × 10 × 7.
e|What is the area of a circle with radius 5 cm?|25π cm²|10π cm²|5π cm²|50π cm²|Area = πr² = π × 5² = 25π. 10π is the circumference.
e|What do the exterior angles of any polygon add up to?|360°|180°|540°|720°|If you walk right round the shape, you make one full turn.
e|What is the volume of a cuboid that measures 4 cm by 5 cm by 6 cm?|120 cm³|15 cm³|60 cm³|148 cm³|Volume = length × width × height = 4 × 5 × 6. The surface area is 148 cm².
e|What is the circumference of a circle with diameter 12 cm?|12π cm|6π cm|36π cm|24π cm|Circumference = π × diameter. The area would be 36π cm².
e|What is the longest side of a right-angled triangle called?|Hypotenuse|Adjacent|Opposite|Radius|The hypotenuse is always opposite the right angle.
e|How many lines of symmetry does a regular hexagon have?|6|3|12|2|Three go through opposite corners, and three through the middles of opposite sides.
e|The point (3, −1) moves 2 left and 4 up. Where is it now?|(1, 3)|(5, 3)|(1, −5)|(7, −3)|Moving left takes 2 from x, and moving up adds 4 to y.
e|A trapezium has parallel sides of 5 cm and 9 cm, and a height of 4 cm. What is its area?|28 cm²|180 cm²|56 cm²|18 cm²|Area = 1/2 × (5 + 9) × 4 = 28.
e|What is true about alternate angles between parallel lines?|They are equal|They add up to 180°|They add up to 90°|They add up to 360°|Alternate angles make a Z shape. Co-interior angles are the ones that add up to 180°.
m|What is each interior angle of a regular octagon?|135°|45°|120°|140°|Each exterior angle is 360° ÷ 8 = 45°, and 180° − 45° = 135°.
m|The longest side of a right-angled triangle is 13 cm. Another side is 5 cm. How long is the third side?|12 cm|8 cm|18 cm|14 cm|13² − 5² = 169 − 25 = 144, and √144 = 12.
m|What is the volume of a cylinder with radius 3 cm and height 10 cm?|90π cm³|30π cm³|60π cm³|900π cm³|Volume = πr²h = π × 9 × 10.
m|Two triangles are similar. A 4 cm side on the small one matches a 10 cm side on the large one. What does a 6 cm side match?|15 cm|12 cm|16 cm|24 cm|The scale factor is 10 ÷ 4 = 2.5, and 6 × 2.5 = 15. Adding 6 does not work.
m|What is the surface area of a cube with sides of 5 cm?|150 cm²|125 cm²|100 cm²|25 cm²|There are 6 faces, each with an area of 25 cm².
m|What is the perimeter of a semicircle with radius 4 cm, including its straight edge?|(4π + 8) cm|4π cm|(8π + 8) cm|16π cm|The curved part is half of 8π, which is 4π. The straight edge is the diameter, 8 cm.
m|Which three lengths make a right-angled triangle?|8, 15, 17|5, 6, 7|7, 8, 10|9, 10, 14|8² + 15² = 64 + 225 = 289 = 17². The others do not fit Pythagoras.
m|Each exterior angle of a regular polygon is 24°. How many sides does it have?|15|12|24|18|The exterior angles add up to 360°, and 360 ÷ 24 = 15.
m|In a right-angled triangle, the side opposite angle A is 3 cm and the hypotenuse is 5 cm. What is sin A?|3/5|4/5|3/4|5/3|Sine is opposite ÷ hypotenuse. Here cos A is 4/5 and tan A is 3/4.
m|An isosceles triangle has one angle of 40° between its two equal sides. What is each of the other angles?|70°|40°|100°|140°|The other two are equal and share 180° − 40° = 140°.
m|The diagonals of a rhombus are 10 cm and 24 cm long. How long is each side?|13 cm|17 cm|34 cm|12 cm|The diagonals cross at right angles and halve each other. That makes triangles with sides 5, 12 and 13.
m|The point (2, 5) is reflected in the line y = x. Where does it land?|(5, 2)|(−2, 5)|(2, −5)|(−5, −2)|Reflecting in y = x swaps the two coordinates.
h|A box measures 3 cm by 4 cm by 12 cm. What is the length of the longest straight rod that fits inside?|13 cm|19 cm|12 cm|15 cm|Use Pythagoras in 3D: √(9 + 16 + 144) = √169 = 13.
h|What is the area of an equilateral triangle with sides of 6 cm?|9√3 cm²|18 cm²|9 cm²|18√3 cm²|The height is √(36 − 9) = √27 = 3√3, and 1/2 × 6 × 3√3 = 9√3.
h|A circle fits exactly inside a square with sides of 10 cm. What area of the square is outside the circle?|(100 − 25π) cm²|(100 − 10π) cm²|25π cm²|(40 − 10π) cm²|The square is 100 cm². The circle has radius 5 cm, so its area is 25π cm².
h|The angles of a triangle are x, 2x and 3x. What is the largest angle?|90°|60°|120°|30°|6x = 180°, so x = 30° and the largest angle is 90°.
h|A 2.5 m ladder leans on a vertical wall. Its foot is 0.7 m from the wall. How high up the wall does it reach?|2.4 m|1.8 m|3.2 m|2.6 m|2.5² − 0.7² = 6.25 − 0.49 = 5.76, and √5.76 = 2.4.
h|What is the smaller angle between the hands of a clock at 3:30?|75°|90°|105°|60°|The minute hand is at 180°. The hour hand is halfway from 3 to 4, at 105°.
h|Each interior angle of a regular polygon is 5 times its exterior angle. How many sides does it have?|12|10|6|5|The two angles add up to 180°, so the exterior angle is 30°. Then 360 ÷ 30 = 12.
h|The surface area of a cube is 96 cm². What is its volume?|64 cm³|16 cm³|96 cm³|512 cm³|Each face is 96 ÷ 6 = 16 cm², so each side is 4 cm and the volume is 4³.
h|A right-angled triangle has an angle of 30° and a hypotenuse of 12 cm. How long is the side opposite the 30° angle?|6 cm|6√3 cm|4 cm|24 cm|sin 30° = 1/2, so the side is half the hypotenuse. The triangle is half of an equilateral one.
h|A square has an area of 50 cm². How long is its diagonal?|10 cm|25 cm|20 cm|5 cm|If the side is s, then s² = 50. The diagonal squared is s² + s² = 100.
h|A triangle has sides of 13 cm, 13 cm and 10 cm. What is its area?|60 cm²|65 cm²|130 cm²|30 cm²|Split it in half to make two right-angled triangles with sides 5, 12 and 13. The height is 12 cm.
h|How many diagonals does a 10-sided polygon have?|35|70|45|20|Each corner joins to 7 others by a diagonal. 10 × 7 counts each one twice, so halve it.
`,
  },
  mpro: {
    name: 'Probability and statistics',
    rows: `
e|You roll a fair six-sided dice. What is the probability of a prime number?|1/2|1/3|2/3|5/6|The primes are 2, 3 and 5, so it is 3 out of 6. Remember that 1 is not prime.
e|The probability of rain is 0.35. What is the probability that it does not rain?|0.65|0.75|0.35|0.55|The probabilities add up to 1, and 1 − 0.35 = 0.65.
e|What is the mean of these numbers? // 4, 7, 9, 12|8|7|32|9|The total is 32, and 32 ÷ 4 = 8.
e|What is the median of these numbers? // 3, 9, 4, 14, 5|5|4|7|11|Put them in order first: 3, 4, 5, 9, 14. The middle one is 5.
e|What is the range of these temperatures? // −3°C, 5°C, 2°C, 8°C|11°C|5°C|8°C|3°C|Highest − lowest = 8 − (−3) = 11.
e|A bag holds 3 red and 5 blue counters. What is the probability of picking a red one?|3/8|3/5|5/8|1/3|There are 3 reds out of 8 counters altogether.
e|You flip two fair coins. What is the probability of two heads?|1/4|1/2|1/3|3/4|The outcomes are HH, HT, TH and TT. Only one of the four is two heads.
e|The probability of winning a game is 1/5. About how many wins would you expect in 200 games?|40|5|100|50|Expected wins = 1/5 × 200 = 40.
e|What is the mode of these numbers? // 2, 3, 3, 5, 7, 7, 7|7|3|5|4|The mode is the most common value, and 7 appears three times.
e|As the weather gets warmer, sales of hot chocolate fall. What kind of correlation is this?|Negative|Positive|None at all|Equal|One goes up as the other goes down, so the correlation is negative.
e|You roll two dice, one red and one blue. How many different outcomes are there?|36|12|6|18|Each of the 6 red results can go with each of the 6 blue results.
e|A pie chart shows 80 people. How many are in a sector of 90°?|20|90|40|25|90° is 1/4 of 360°, and 1/4 of 80 is 20.
m|You roll two fair dice. What is the probability that the total is 7?|1/6|1/12|7/36|1/7|There are 6 ways: 1+6, 2+5, 3+4, 4+3, 5+2 and 6+1. 6/36 = 1/6.
m|You flip a fair coin and roll a fair dice. What is the probability of a head and a 6?|1/12|1/8|2/3|1/6|The events are independent, so multiply: 1/2 × 1/6 = 1/12.
m|The mean of 5 numbers is 8. A sixth number makes the mean 9. What is the sixth number?|14|9|10|17|The total goes from 5 × 8 = 40 to 6 × 9 = 54, so the new number is 14.
m|In a quiz, 2 people score 1, 5 people score 2 and 3 people score 3. What is the mean score?|2.1|2|7|2.5|The total is 2 + 10 + 9 = 21 for 10 people, and 21 ÷ 10 = 2.1.
m|You flip two fair coins. What is the probability of at least one head?|3/4|1/4|1/2|2/3|The only way to miss is two tails, so it is 1 − 1/4.
m|A bag has blue, green and red balls. P(blue) = 0.3 and P(green) = 0.45. What is P(red)?|0.25|0.75|0.15|0.35|The three probabilities add up to 1, and 1 − 0.75 = 0.25.
m|In a class of 30, 18 play football, 12 play tennis and 5 play both. How many play neither?|5|0|7|10|18 + 12 − 5 = 25 play at least one sport, which leaves 5.
m|A drawing pin is dropped 150 times and lands point up 45 times. What is the relative frequency of point up?|0.3|0.45|0.7|0.15|45 ÷ 150 = 0.3.
m|Five friends earn similar wages. Then a millionaire joins them. Which average changes the most?|The mean|The median|The mode|They all change equally|The mean uses every value, so one extreme value pulls it a long way.
m|A café offers 3 sandwiches, 4 drinks and 2 cakes. How many different meals of one of each are there?|24|9|12|14|Multiply the choices: 3 × 4 × 2 = 24.
m|You roll a fair dice twice. What is the probability of no sixes?|25/36|1/36|5/6|10/36|The chance of no six is 5/6 each time, and 5/6 × 5/6 = 25/36.
m|Which of these is continuous data?|Heights of pupils|Goals in a match|Number of siblings|Cars in a car park|Continuous data is measured and can take any value. The others are counted.
h|A bag has 4 red and 3 blue balls. You take two without putting any back. What is the probability that both are red?|2/7|16/49|4/7|1/2|4/7 × 3/6 = 12/42 = 2/7. After one red is taken, 3 reds are left out of 6.
h|You roll a fair dice twice. What is the probability of at least one six?|11/36|1/3|1/36|25/36|P(no six) = 25/36, so P(at least one) = 11/36. Adding 1/6 + 1/6 counts a double six twice.
h|In how many orders can you arrange the letters of the word MATH?|24|16|4|256|There are 4 choices, then 3, then 2, then 1: 4 × 3 × 2 × 1 = 24.
h|The mean of 10 numbers is 12. One number is removed and the mean falls to 11. Which number was removed?|21|11|1|12|The total falls from 120 to 9 × 11 = 99, and 120 − 99 = 21.
h|Five people all shake hands with each other once. How many handshakes are there?|10|20|25|5|Each of the 5 shakes 4 hands, but that counts each handshake twice. 5 × 4 ÷ 2 = 10.
h|12 boys have a mean score of 60 and 18 girls have a mean score of 70. What is the mean for everyone?|66|65|64|67|The total is 720 + 1,260 = 1,980 for 30 pupils. There are more girls, so the mean is nearer 70.
h|You roll two fair dice and multiply the scores. What is the probability that the answer is even?|3/4|1/2|1/4|2/3|The answer is odd only if both scores are odd: 1/2 × 1/2 = 1/4.
h|You flip three fair coins. What is the probability of exactly two heads?|3/8|1/4|1/2|2/3|There are 8 outcomes, and three of them work: HHT, HTH and THH.
h|A bag has 3 red and 2 green sweets. You take two at random. What is the probability that they are the same colour?|2/5|13/25|3/10|1/2|Both red is 3/5 × 2/4 = 3/10, and both green is 2/5 × 1/4 = 1/10. Together that is 4/10.
h|Five positive whole numbers have a mean of 6, a median of 7 and a single mode of 8. What is the largest the smallest number could be?|3|1|2|4|The top three must be 7, 8 and 8. The total is 30, so the other two add to 7 and must be different: 3 and 4.
h|How many three-digit codes can you make from the digits 1, 2, 3, 4 and 5 if no digit is repeated?|60|125|15|10|There are 5 choices, then 4, then 3: 5 × 4 × 3 = 60.
h|You roll a fair dice twice. What is the probability that the second score is higher than the first?|5/12|1/2|1/3|7/12|The scores match 6 times out of 36. The other 30 split equally, so it is 15/36.
`,
  },
  mcha: {
    name: 'Challenge problems',
    rows: `
e|What is the smallest three-digit number whose digits add up to 20?|299|389|398|488|Keep the first digit as small as you can. The other two add up to 18 at most, so it must be 2.
e|Work this out. // 1 − 2 + 3 − 4 + … − 98 + 99|50|−50|99|0|Pair them up: (1 − 2), (3 − 4) and so on give 49 lots of −1. Then −49 + 99 = 50.
e|How many prime numbers are less than 30?|10|9|11|12|They are 2, 3, 5, 7, 11, 13, 17, 19, 23 and 29.
e|5 cats catch 5 mice in 5 minutes. How long do 100 cats take to catch 100 mice at the same rate?|5 minutes|100 minutes|20 minutes|1 minute|Each cat catches one mouse in 5 minutes, so 100 cats catch 100 mice in the same time.
e|What do the digits of 10¹⁰ − 1 add up to?|90|99|10|81|10¹⁰ − 1 is ten 9s in a row, and 10 × 9 = 90.
e|Think of a number. Double it, add 6, halve the result, then take away your first number. What is left?|3|6|0|It depends on the number|Start with n. You get 2n + 6, then n + 3, and taking away n leaves 3.
e|Today is Monday. What day will it be in 100 days?|Wednesday|Tuesday|Thursday|Monday|98 days is exactly 14 weeks, so it is 2 days after Monday.
e|Work this out in your head. // 99 × 101|9,999|9,990|10,001|9,899|99 × 101 = 99 × 100 + 99 = 9,900 + 99. It is also 100² − 1².
e|A rectangle has an area of 24 cm² and sides that are whole numbers of centimetres. What is its smallest possible perimeter?|20 cm|22 cm|28 cm|50 cm|The sides 4 and 6 are closest together, and 2 × (4 + 6) = 20.
e|What is 1/2 of 2/3 of 3/4 of 4/5 of 100?|20|10|25|40|The numbers on the top and bottom cancel, which leaves 1/5 of 100.
e|One bus leaves every 12 minutes and another every 15 minutes. Both leave at 9:00. When do they next leave together?|10:00|9:27|9:30|12:00|The lowest common multiple of 12 and 15 is 60, so it is 60 minutes later.
e|How many two-digit numbers are multiples of 7?|13|14|12|15|They run from 14 = 2 × 7 to 98 = 14 × 7, which is 13 numbers.
m|Add any two-digit number to the number with its digits swapped. Which number always divides the total?|11|9|7|10|(10a + b) + (10b + a) = 11a + 11b = 11(a + b).
m|Five consecutive whole numbers add up to 100. What is the largest of them?|22|20|24|18|The middle one is the mean, 100 ÷ 5 = 20. The numbers are 18, 19, 20, 21 and 22.
m|A farm has hens and rabbits. There are 20 heads and 56 legs. How many rabbits are there?|8|12|10|14|If all 20 were hens there would be 40 legs. The 16 extra legs come in pairs, so there are 8 rabbits.
m|A cube is painted, then cut into 27 equal small cubes. How many small cubes have exactly two painted faces?|12|8|6|24|They are the ones in the middle of each edge, and a cube has 12 edges.
m|What is the last digit of 7²³?|3|7|9|1|The last digits repeat 7, 9, 3, 1. 23 ÷ 4 leaves remainder 3, so it is the third one.
m|Work this out. // 1/(1×2) + 1/(2×3) + 1/(3×4) + … + 1/(9×10)|9/10|1/10|10/11|1/2|1/(1×2) = 1 − 1/2, 1/(2×3) = 1/2 − 1/3 and so on. Nearly everything cancels, leaving 1 − 1/10.
m|What is half of 2¹⁰?|2⁹|1¹⁰|2⁵|2⁸|Halving takes away one factor of 2, so the power goes down by 1.
m|How many squares of any size are there in a 4 by 4 grid?|30|16|17|20|There are 16 small ones, 9 that are 2 by 2, 4 that are 3 by 3 and 1 that is 4 by 4.
m|What is the smallest number above 1 that leaves remainder 1 when you divide it by 2, 3, 4 or 5?|61|31|121|59|One less than the number must be a multiple of 2, 3, 4 and 5. The smallest is 60.
m|How many whole numbers from 1 to 100 are multiples of 3 or 5, or both?|47|53|33|46|There are 33 multiples of 3 and 20 of 5, but 6 are multiples of both. 33 + 20 − 6 = 47.
m|A 70 m rope is cut into three. Each piece is twice as long as the one before. How long is the longest piece?|40 m|10 m|20 m|35 m|The pieces are x, 2x and 4x, so 7x = 70 and 4x = 40.
m|The rule a ★ b means 2a + b. What is 3 ★ (1 ★ 4)?|12|13|15|10|1 ★ 4 = 2 + 4 = 6. Then 3 ★ 6 = 6 + 6 = 12.
h|You walk along the lines of a grid, moving only right or up. How many ways are there to go 3 right and 2 up?|10|5|6|12|There are 5 moves, and you choose which 2 are ‘up’. That is 5 × 4 ÷ 2 = 10.
h|Two circles share a centre. A 10 cm line has both ends on the big circle and just touches the small one. What is the area between the circles?|25π cm²|100π cm²|10π cm²|50π cm²|By Pythagoras, R² − r² = 5² = 25. The area is πR² − πr² = 25π.
h|1/7 = 0.142857142857… What is the 100th digit after the decimal point?|8|1|5|7|The pattern repeats every 6 digits. 100 leaves remainder 4 when divided by 6, and the 4th digit is 8.
h|How many pairs of positive whole numbers x and y fit x² − y² = 35?|2|1|4|3|(x + y)(x − y) = 35, which is 35 × 1 or 7 × 5. These give (18, 17) and (6, 1).
h|For how many positive whole numbers n is (n + 6)/n a whole number?|4|6|3|2|(n + 6)/n = 1 + 6/n, so n must be a factor of 6: 1, 2, 3 or 6.
h|Solve 2ˣ = 8ˣ⁻².|x = 3|x = 2|x = 6|x = 4|8 = 2³, so x = 3(x − 2). This gives x = 3x − 6 and x = 3.
h|You write every whole number from 1 to 100. How many times do you write the digit 7?|20|10|11|19|It appears 10 times as a units digit and 10 times as a tens digit. 77 counts twice.
h|A square has all four corners on a circle of radius 4 cm. What is the area of the square?|32 cm²|16 cm²|64 cm²|16π cm²|The diagonal is 8 cm. The diagonals split the square into 4 triangles, each with an area of 8 cm².
h|Three numbers are added in pairs. The totals are 11, 14 and 17. What is the largest of the three numbers?|10|7|4|12|Adding the totals counts each number twice, so all three add to 21. The largest is 21 − 11 = 10.
h|How many three-digit numbers have only odd digits?|125|60|450|500|Each digit can be 1, 3, 5, 7 or 9, so there are 5 × 5 × 5.
h|What is the remainder when 2¹⁰⁰ is divided by 5?|1|2|3|4|The remainders repeat 2, 4, 3, 1. Since 100 is a multiple of 4, the remainder is 1.
h|A right-angled triangle has a perimeter of 30 cm and a hypotenuse of 13 cm. What is its area?|30 cm²|60 cm²|32.5 cm²|65 cm²|The other sides add to 17 and their squares add to 169. So 2ab = 289 − 169 = 120, and the area is ab/2 = 30.
`,
  },
};
