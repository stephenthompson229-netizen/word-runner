/* 11+ MATHS QUESTION BANK, for Year 6 pupils taking school entrance exams
   Laid out exactly like questions.js:  level | question | right answer | wrong | wrong | wrong | why
   Based on the style and topics of the sample papers from Eltham College, Colfe's and St Dunstan's College. The questions are original, and each numerical answer was checked by calculation.
   Topic names here must be different from the ones in the other question files. */
const MATHS6 = {
  scalc: {
    name: 'Calculation and place value',
    rows: `
e|What is 6,478 + 2,745?|9,223|9,123|8,223|9,213|Add in columns and remember to carry: 8 + 5 = 13, so write 3 and carry 1.
e|What is 4,205 − 368?|3,837|3,937|4,163|3,847|Subtract in columns, exchanging when you need to. Check by adding: 3,837 + 368 = 4,205.
e|What is 67 × 8?|536|486|546|528|60 × 8 = 480 and 7 × 8 = 56, and 480 + 56 = 536.
e|What is 4,536 ÷ 9?|504|54|540|514|9 goes into 45 five times, into 3 no times, and into 36 four times. The zero matters.
e|What is the value of the 7 in 372,805?|Seventy thousand|Seven thousand|Seven hundred thousand|Seven hundred|The 7 is in the ten-thousands column.
e|Work this out. // 18 − 4 × 3|6|42|2|26|Multiply first: 4 × 3 = 12, then 18 − 12 = 6.
e|Round 46,782 to the nearest thousand.|47,000|46,000|46,800|50,000|The hundreds digit is 7, so round the 46 thousands up to 47 thousands.
e|The temperature is −3°C. It rises by 8 degrees. What is it now?|5°C|11°C|−5°C|8°C|It takes 3 degrees to reach zero, which leaves 5 more.
e|What is 3.6 × 100?|360|36|3,600|0.036|Each digit moves two places to the left.
e|Add together 78, 246 and 5.|329|319|819|374|Line up the units: 78 + 246 = 324, and 324 + 5 = 329.
e|Which of these is a prime number?|29|27|21|39|27 = 3 × 9, 21 = 3 × 7 and 39 = 3 × 13. Only 29 has no factors except 1 and itself.
e|What is 7 squared?|49|14|42|72|7 squared means 7 × 7, not 7 × 2.
m|What is 34 × 26?|884|272|874|824|34 × 20 = 680 and 34 × 6 = 204, and 680 + 204 = 884.
m|150 children are going on a trip. Each coach holds 48 children. How many coaches are needed?|4|3|5|2|3 coaches hold 144, which leaves 6 children. They still need a coach, so round up.
m|What is 3,128 ÷ 17?|184|174|194|148|17 × 184 = 3,128. Writing out the 17 times table first makes long division easier.
m|Work this out. // (14 + 16) × −3|−90|90|−34|−62|Do the brackets first to get 30. A positive times a negative is negative.
m|How many factors does 36 have?|9|8|6|7|They are 1, 2, 3, 4, 6, 9, 12, 18 and 36. Square numbers have an odd number of factors.
m|What is the highest common factor of 24 and 40?|8|4|120|12|8 is the largest number that divides exactly into both. 120 is the lowest common multiple.
m|Work this out. // −12 − 19|−31|7|−7|31|Start at −12 and go 19 further down.
m|Work this out. // 3 × 5²|75|225|30|45|Square the 5 first to get 25, then multiply by 3.
m|23 × 47 = 1,081. What is 2.3 × 4.7?|10.81|108.1|1.081|0.1081|Each number is 10 times smaller, so the answer is 100 times smaller. Check: 2 × 5 is about 10.
m|A theatre has 14 blocks. Each block has 12 rows of 25 seats. How many seats are there?|4,200|3,600|4,000|420|12 × 25 = 300 seats in a block, and 14 × 300 = 4,200.
m|Which number is halfway between 43,000 and 44,000?|43,500|43,050|43,005|44,500|The gap is 1,000, so go 500 up from 43,000.
m|Work this out. // 1,250 − 475 + 325|1,100|450|1,050|2,050|Work from left to right: 1,250 − 475 = 775, then add 325.
h|What is the missing number? // 5.6 ÷ 0.7 = 56 ÷ ____|7|0.07|70|0.7|5.6 has been multiplied by 10, so multiply 0.7 by 10 to keep the answer the same.
h|What is the missing number? // 4.32 ÷ 0.6 = 432 ÷ ____|60|6|0.6|600|4.32 has been multiplied by 100, so 0.6 must be multiplied by 100 too.
h|How many square numbers are there between 50 and 150?|5|4|6|7|They are 64, 81, 100, 121 and 144.
h|What is the smallest number that 2, 3, 4, 5 and 6 all divide into exactly?|60|120|30|720|30 is not a multiple of 4. The next multiple of 30 is 60, and that works for all five.
h|What is the remainder when 1,000 is divided by 7?|6|4|2|1|7 × 142 = 994, and 1,000 − 994 = 6.
h|Find a quick way to work this out. // 99 × 47 + 47|4,700|4,653|4,747|9,400|99 lots of 47 plus one more lot makes 100 lots of 47.
h|Which of these calculations is wrong?|2,032 ÷ 8 = 255|1,512 ÷ 6 = 252|1,771 ÷ 7 = 253|1,285 ÷ 5 = 257|Check by multiplying: 255 × 8 = 2,040, so 2,032 ÷ 8 is 254.
h|Which calculation equals 8?|(24 − 8) ÷ 4 + 4|24 − 8 ÷ (4 + 4)|24 − (8 ÷ 4) + 4|(24 − 8) ÷ (4 + 4)|16 ÷ 4 + 4 = 8. The others make 23, 26 and 2.
h|Divide 2,025 by the sum of its digits. What do you get?|225|25|205|2,250|2 + 0 + 2 + 5 = 9, and 2,025 ÷ 9 = 225.
h|What do all the prime numbers between 10 and 20 add up to?|60|41|75|49|11 + 13 + 17 + 19 = 60. 15 is not prime because it is 3 × 5.
h|Two numbers multiply to make 96 and add to make 20. What is the difference between them?|4|2|8|10|Try factor pairs of 96. 8 × 12 = 96 and 8 + 12 = 20, so the difference is 4.
h|Find a quick way to work this out. // 25 × 17 × 4|1,700|1,070|425|17,000|Change the order: 25 × 4 = 100, and 100 × 17 = 1,700.
`,
  },
  sfrac: {
    name: 'Fractions, decimals and percentages',
    rows: `
e|Write 3/5 as a decimal.|0.6|0.35|3.5|0.53|3/5 is the same as 6/10, which is 0.6.
e|What is 25% of 140?|35|25|70|14|25% is a quarter, and 140 ÷ 4 = 35.
e|Write 0.7 as a percentage.|70%|7%|0.7%|700%|Multiply by 100: 0.7 is 70 out of 100.
e|Work this out. // 1/4 + 1/2|3/4|2/6|1/6|1/8|Change 1/2 to 2/4 first, then 1/4 + 2/4 = 3/4.
e|Write 18/24 in its simplest form.|3/4|2/3|6/7|1/8|Divide the top and bottom by 6.
e|What is 2/7 of 84?|24|12|42|28|One seventh is 84 ÷ 7 = 12, so two sevenths are 24.
e|Which of these numbers is the largest?|0.8|0.79|0.08|0.709|Compare the tenths first. 0.8 has 8 tenths, and the others have 7 or none.
e|Work this out. // 4.25 + 10.3 + 2.07|16.62|15.62|16.35|7.35|Line up the decimal points and write 10.3 as 10.30.
e|What is 10% of £45?|£4.50|£0.45|£9.00|£5.40|To find 10%, divide by 10.
e|Write 3/10 as a percentage.|30%|3%|13%|33%|3/10 is the same as 30/100.
e|Work this out. // 1 − 3/8|5/8|3/5|4/8|2/8|One whole is 8/8, and 8/8 − 3/8 = 5/8.
e|Which list goes from smallest to largest?|0.05, 0.5, 0.55|0.5, 0.05, 0.55|0.55, 0.5, 0.05|0.05, 0.55, 0.5|0.05 has no tenths, so it is the smallest. 0.5 is the same as 0.50.
m|What is 15% of 260?|39|26|36|52|10% is 26 and 5% is 13, and 26 + 13 = 39.
m|Work this out. // 5/8 + 1/6|19/24|6/14|6/24|17/24|Use 24 as the bottom number: 15/24 + 4/24 = 19/24.
m|Work this out. // 2 1/3 − 1 1/2|5/6|1 1/6|1 5/6|1/6|Change to improper fractions: 7/3 − 3/2 = 14/6 − 9/6 = 5/6.
m|Which fraction is halfway between 1/4 and 1/2?|3/8|1/3|3/4|5/8|Write them as 2/8 and 4/8. Halfway between is 3/8.
m|What is 12 as a percentage of 48?|25%|12%|40%|4%|12/48 = 1/4 = 25%.
m|Zara eats 1/4 of a pizza and Tom eats 2/5 of it. What fraction is left?|7/20|13/20|3/9|6/20|They eat 5/20 + 8/20 = 13/20, which leaves 7/20.
m|What is 0.3 × 0.4?|0.12|1.2|0.7|0.012|3 × 4 = 12, and there are two decimal places in the question, so there are two in the answer.
m|Which of these has a different answer from the other three?|30% of 140|5/8 of 64|4/9 of 90|20% of 200|30% of 140 is 42. The other three are all 40.
m|Work this out. // 2/3 ÷ 4|1/6|8/3|2/7|1/3|Sharing 2/3 into 4 parts gives 2/12, which is 1/6.
m|A coat costs £80. It is reduced by 35%. What is the new price?|£52|£28|£45|£55|35% of £80 is £28, and £80 − £28 = £52.
m|Which two numbers add up to 0.15?|0.08 and 0.07|0.1 and 0.5|0.8 and 0.7|0.05 and 0.01|8 hundredths plus 7 hundredths is 15 hundredths.
m|Work this out. // 3/5 × 10/9|2/3|13/14|30/14|1/3|3 × 10 = 30 and 5 × 9 = 45. Then 30/45 simplifies to 2/3.
h|20% of a number is 45. What is the number?|225|9|90|65|20% is one fifth, so the whole number is 45 × 5.
h|A park is 1/3 grass and 2/5 trees. The rest is a lake. What fraction is the lake?|4/15|11/15|5/8|3/8|5/15 + 6/15 = 11/15, which leaves 4/15.
h|Ella spends 1/3 of her money, then half of what is left. She has £12. How much did she start with?|£36|£24|£72|£48|Work backwards. £12 is half of £24, and £24 is 2/3 of £36.
h|Which fraction is closest to 1/2?|5/11|4/9|3/7|7/12|5/11 is only 1/22 away from 1/2. The others are 1/18, 1/14 and 1/12 away.
h|You put the digits 1, 2, 3 and 4 into two fractions and add them. What is the smallest total you can make?|5/6|11/12|3/7|1 1/4|Put the small digits on top: 1/3 + 2/4 = 5/6, which beats 1/4 + 2/3 = 11/12.
h|What is the missing number? // 0.2 × ____ = 0.05|0.25|0.4|2.5|0.025|Divide: 0.05 ÷ 0.2 is the same as 0.5 ÷ 2, which is 0.25.
h|What is 40% of 60 added to 60% of 40?|48|50|24|100|Both are 24. In fact 40% of 60 is always equal to 60% of 40.
h|A price goes up by 10% to £66. What was it before?|£60|£59.40|£56|£72.60|£66 is 110% of the old price, so 10% is £6 and 100% is £60.
h|Work this out. // 1/2 + 1/4 + 1/8 + 1/16|15/16|4/30|7/8|1|In sixteenths this is 8 + 4 + 2 + 1 = 15.
h|Two equal squares are joined to make a rectangle. 3/4 of one square and 2/5 of the other are shaded. What fraction of the rectangle is shaded?|23/40|23/20|5/9|5/20|Add to get 23/20 of a square. The rectangle is two squares, so halve it.
h|3/8 of a number is 27. What is 2/3 of the same number?|48|72|18|54|1/8 is 9, so the number is 72. Then 2/3 of 72 is 48.
h|Which fraction is more than 3/4 but less than 4/5?|7/9|5/7|2/3|9/11|7/9 is about 0.78, which is between 0.75 and 0.8. 9/11 is about 0.82.
`,
  },
  salg: {
    name: 'Sequences and missing numbers',
    rows: `
e|What comes next? // 9, 14, 19, 24, …|29|28|30|34|The numbers go up by 5 each time.
e|What comes next? // 112, 101, 90, 79, …|68|69|78|67|The numbers go down by 11 each time.
e|Solve x + 9 = 23.|x = 14|x = 32|x = 16|x = 13|Take 9 away from both sides.
e|What is the missing number? // 240 + ____ = 600|360|840|460|340|Subtract: 600 − 240 = 360.
e|What is 5n when n = 7?|35|57|12|2|5n means 5 × n.
e|Find the value of 3a + 2b when a = 4 and b = 5.|22|60|14|23|3 × 4 = 12 and 2 × 5 = 10, and 12 + 10 = 22.
e|What comes next? // 4, 8, 16, 32, …|64|40|48|36|Each number is double the one before.
e|What is the missing number? // 183 − ____ = 75|108|258|118|98|Subtract: 183 − 75 = 108.
e|I think of a number, multiply it by 4 and add 3. I get 31. What is my number?|7|8|28|6|Work backwards: 31 − 3 = 28, and 28 ÷ 4 = 7.
e|What is the missing number? // 81, 27, 9, ____|3|1|0|6|Each number is divided by 3.
e|The rule is ‘double, then subtract 1’. The first number is 5. What is the third number?|17|9|33|18|5 becomes 9, and 9 becomes 17.
e|What is the 15th odd number?|29|31|30|15|Double 15 and take away 1. For example, the 3rd odd number is 2 × 3 − 1 = 5.
m|Solve 2x − 7 = 19.|x = 13|x = 6|x = 24|x = 12|Add 7 to get 2x = 26, then halve it.
m|A sequence starts at 600 and goes down by 90 each time. What is the first number below zero?|−30|−90|−60|−10|600 − 6 × 90 = 60, and 60 − 90 = −30.
m|Which number is not in this sequence? // 4, 11, 18, 25, …|70|39|53|74|Every number is 3 less than a multiple of 7. 70 + 3 = 73 is not a multiple of 7.
m|p − 3q = 12. What is p when q = 5?|27|−3|15|17|3q = 15, and p − 15 = 12, so p = 27.
m|p − 3q = 12. What is q when p = 30?|6|14|18|9|30 − 3q = 12, so 3q = 18 and q = 6.
m|Pattern 1 has 6 tiles, pattern 2 has 10 and pattern 3 has 14. How many tiles does pattern 20 have?|82|80|120|76|It goes up in 4s, so the rule is 4 × pattern number + 2. That gives 80 + 2.
m|Cinema tickets cost £9 for an adult and £4 for a child, so C = 9a + 4k. What do 2 adults and 3 children pay?|£30|£35|£26|£65|9 × 2 = 18 and 4 × 3 = 12, and 18 + 12 = 30.
m|The rule is ‘subtract 5, then divide by 5’. What number comes just before 50?|255|245|9|55|Work backwards: 50 × 5 = 250, then add 5.
m|Three times a number, take away 8, is 40. What is the number?|16|48|32|11|40 + 8 = 48, and 48 ÷ 3 = 16.
m|A square has sides of length y. Which expression gives its perimeter?|4y|y + 4|2y|y²|There are four equal sides: y + y + y + y = 4y. Its area is y².
m|Two consecutive whole numbers add up to 87. What is the smaller one?|43|44|42|41|Take away 1 and halve: 86 ÷ 2 = 43. Check: 43 + 44 = 87.
m|Solve 4x + 5 = 2x + 17.|x = 6|x = 11|x = 12|x = 2|Take 2x from both sides to get 2x + 5 = 17, so 2x = 12.
h|Solve 10g + 300 = 540 − 20g.|g = 8|g = 24|g = 28|g = 12|Add 20g to both sides to get 30g + 300 = 540. Then 30g = 240.
h|In a sequence you add the last two numbers to get the next. The 5th number is 13 and the 6th is 21. What is the 1st?|2|1|3|5|Work backwards by subtracting: 21, 13, 8, 5, 3, 2.
h|A pattern repeats: circle, square, star, moon, heart, kite, cross. What is the 100th shape?|Square|Circle|Star|Moon|There are 7 shapes. 7 × 14 = 98, so the 99th is a circle and the 100th is a square.
h|I find a third of my number and add 10. The answer is 4 less than my number. What is my number?|21|9|18|24|A third of 21 is 7, and 7 + 10 = 17, which is 4 less than 21.
h|Three consecutive even numbers add up to 78. What is the largest?|28|26|24|30|The middle one is 78 ÷ 3 = 26, so they are 24, 26 and 28.
h|Find x. // x + y = 17 and x − y = 5|11|6|12|22|Add them to get 2x = 22, so x = 11 and y = 6.
h|Tickets cost £9 for an adult and £4 for a child. A group pays exactly £43. How many adults are there?|3|4|2|1|3 adults cost £27, which leaves £16 for 4 children. No other number of adults works.
h|What is the 10th number in this sequence? // 1, 3, 6, 10, 15, …|55|45|50|66|These are the triangular numbers. The 10th is 1 + 2 + 3 + … + 10 = 55.
h|The rule is ‘multiply by 3, then subtract 4’. The first number is 5. What is the fourth number?|83|29|245|41|The sequence is 5, 11, 29, 83.
h|Solve 20 − 3x = 35.|x = −5|x = 5|x = 15|x = −15|Take away 20 to get −3x = 15, so x = −5. Check: 20 + 15 = 35.
h|Pattern 1 has 6 tiles, and each pattern has 4 more tiles than the last. Which pattern has 202 tiles?|50|200|51|49|The rule is 4 × pattern number + 2. So take away 2 and divide by 4: 200 ÷ 4 = 50.
h|a is double b, and b is three times c. If a = 42, what is c?|7|21|14|6|b is half of 42, which is 21. Then c is 21 ÷ 3 = 7.
`,
  },
  srat: {
    name: 'Money, time and measures',
    rows: `
e|How many minutes are there in 3 1/2 hours?|210|350|180|230|3 × 60 = 180, and half an hour is 30 more.
e|4 notebooks cost £6. How much does one cost?|£1.50|£2.00|£1.25|£24.00|£6 ÷ 4 = £1.50.
e|You spend £13.65. How much change do you get from £20?|£6.35|£7.35|£6.45|£7.45|Count up: 35p makes £14, then £6 more makes £20.
e|How many grams are there in 4.5 kg?|4,500|450|45|45,000|There are 1,000 grams in a kilogram.
e|20 sweets are shared in the ratio 1 : 4. How many are in the larger share?|16|5|4|15|There are 5 parts of 4 sweets each, and 4 parts are 16.
e|A film starts at 6:45 pm and lasts 95 minutes. When does it end?|8:20 pm|8:10 pm|7:40 pm|8:30 pm|95 minutes is 1 hour 35 minutes. An hour on is 7:45, and 35 minutes more is 8:20.
e|How many millimetres are there in 25 cm?|250|2,500|2.5|0.25|There are 10 millimetres in a centimetre.
e|3 pizzas feed 8 people. How many pizzas feed 24 people?|9|6|24|12|24 is 3 lots of 8, so you need 3 lots of 3 pizzas.
e|Ravi earns £8.20 an hour. How much does he earn in 5 hours?|£41.00|£40.20|£13.20|£45.00|5 × £8 = £40 and 5 × 20p = £1.
e|How many millilitres are there in 0.6 litres?|600|60|6|6,000|There are 1,000 millilitres in a litre.
e|Write 12 : 8 in its simplest form.|3 : 2|6 : 4|2 : 3|4 : 3|Divide both numbers by 4.
e|On a map, 1 cm stands for 5 km. How far is 7 cm on the map?|35 km|12 km|7 km|70 km|7 × 5 = 35.
m|A train arrives at 1:15 pm. It left 200 minutes earlier. When did it leave?|9:55 am|10:15 am|9:45 am|10:55 am|200 minutes is 3 hours 20 minutes. Going back 3 hours is 10:15, and 20 minutes more is 9:55.
m|The ratio of red to blue beads is 3 : 7. There are 12 more blue beads than red. How many beads are there?|30|22|10|120|The 4 extra parts are 12 beads, so each part is 3. There are 10 parts.
m|Priya earns £9.40 an hour. She works 3 hours on Saturday and 2 1/2 hours on Sunday. How much does she earn?|£51.70|£47.00|£49.40|£56.40|5 hours is £47, and half an hour is £4.70.
m|Magazines cost £2.75 and pens cost £0.85. You buy 3 magazines and 2 pens. What change do you get from £20?|£10.05|£9.95|£11.05|£16.40|£8.25 + £1.70 = £9.95, and £20 − £9.95 = £10.05.
m|6 oranges make 400 ml of juice. How many oranges make 1 litre?|15|12|24|10|3 oranges make 200 ml, and 1 litre is 5 lots of 200 ml.
m|A car travels at 60 km an hour for 2 1/2 hours. How far does it go?|150 km|120 km|125 km|180 km|2 hours is 120 km, and half an hour is 30 km more.
m|A recipe for 6 people needs 250 g of rice. How much is needed for 15 people?|625 g|500 g|600 g|750 g|15 is 2 1/2 lots of 6, and 2 1/2 × 250 = 625.
m|An app earns its maker 35p for each download. It is downloaded 120 times a day. How much is earned in a week?|£294|£42|£210|£2,940|120 × 35p = £42 a day, and 7 × £42 = £294.
m|£84 is shared in the ratio 3 : 4. How much is the smaller share?|£36|£48|£28|£12|There are 7 parts of £12, and 3 × £12 = £36.
m|A clock loses 2 minutes every hour. It is set correctly at 8:00 am. What does it show when the real time is 8:00 pm?|7:36 pm|7:58 pm|8:24 pm|7:48 pm|12 hours pass, so it has lost 24 minutes.
m|5 miles is about 8 km. About how many kilometres is 35 miles?|56|43|38|280|35 is 7 lots of 5, and 7 × 8 = 56.
m|Which pack of apples is the best value?|10 for £1.40|6 for £0.90|4 for £0.64|12 for £1.74|One apple costs 14p, 15p, 16p and 14.5p.
h|Sam has £17 and Jo has £59. They are each given the same amount. Now Jo has twice as much as Sam. How much were they given?|£25|£42|£21|£8|The gap stays £42. Jo now has twice as much, so Sam must have £42, and £42 − £17 = £25.
h|Three equal cubes and a ball have a total mass of 230 g. The ball is 14 g heavier than a cube. What is the mass of a cube?|54 g|72 g|61 g|68 g|Take off the extra 14 g to get 216 g, which is the mass of 4 cubes.
h|Small bags cost 80p and large bags cost £1.10. Leah spends exactly £6.20. How many small bags does she buy?|5|2|4|6|5 small bags cost £4 and 2 large bags cost £2.20. No other mix makes £6.20.
h|A quiz gives 3 points for a right answer and takes away 1 for a wrong one. Kai answers all 15 questions and scores 29. How many were right?|11|10|12|9|All right would be 45. Each wrong answer costs 4, and 45 − 29 = 16, so 4 were wrong.
h|4 machines make 240 toys in 6 hours. How many toys do 6 machines make in 5 hours?|300|360|200|240|One machine makes 240 ÷ 24 = 10 toys an hour, and 6 × 5 × 10 = 300.
h|£120 is shared in the ratio 2 : 3 : 5. How much more is the largest share than the smallest?|£36|£60|£24|£12|There are 10 parts of £12. The largest has 3 more parts than the smallest.
h|A 300 litre tank fills at 12 litres a minute, but 2 litres a minute leak out. How long does it take to fill?|30 minutes|25 minutes|150 minutes|21 minutes|It gains 10 litres each minute, and 300 ÷ 10 = 30.
h|One light flashes every 8 seconds and another every 14 seconds. They flash together. How long until they next flash together?|56 seconds|112 seconds|22 seconds|28 seconds|Find the lowest common multiple of 8 and 14.
h|Mia walks 3 km in 40 minutes. What is her speed in km per hour?|4.5|4|5|2|She walks 1.5 km in 20 minutes, and there are three lots of 20 minutes in an hour.
h|A class of 36 has boys and girls in the ratio 4 : 5. Then 4 more girls join. What is the new ratio of boys to girls?|2 : 3|4 : 9|1 : 2|4 : 5|There were 16 boys and 20 girls. Now it is 16 : 24, which is 2 : 3.
h|Finn has £45 and saves £12.50 each week. How many weeks until he can buy a £200 bike?|13|12|16|4|He needs £155 more. 12 weeks gives only £150, so he needs 13.
h|3 pens and 2 rulers cost £2.10. 1 pen and 2 rulers cost £1.30. How much does a pen cost?|£0.40|£0.80|£0.45|£0.70|The difference is 2 pens, which cost 80p, so one pen is 40p.
`,
  },
  sgeo: {
    name: 'Angles, area and coordinates',
    rows: `
e|Two angles of a triangle are 48° and 67°. What is the third?|65°|115°|75°|55°|The angles in a triangle add up to 180°, and 180 − 48 − 67 = 65.
e|What is the area of a rectangle that is 9 cm by 7 cm?|63 cm²|32 cm²|16 cm²|56 cm²|Area = length × width. The perimeter is 32 cm.
e|What is the perimeter of a regular hexagon with sides of 6 cm?|36 cm|30 cm|12 cm|48 cm|A regular hexagon has 6 equal sides, and 6 × 6 = 36.
e|Two angles make a straight line. One is 128°. What is the other?|52°|62°|232°|38°|Angles on a straight line add up to 180°.
e|Which shape has exactly one pair of parallel sides?|Trapezium|Square|Rhombus|Rectangle|The other three all have two pairs of parallel sides.
e|How many faces does a triangular prism have?|5|6|3|9|It has 2 triangles and 3 rectangles. It has 9 edges.
e|The point (3, 5) moves 4 right and 2 down. Where is it now?|(7, 3)|(5, 9)|(7, 7)|(1, 1)|Moving right adds to the first number. Moving down takes away from the second.
e|What is the volume of a box that is 5 cm by 3 cm by 2 cm?|30 cm³|10 cm³|62 cm³|25 cm³|Volume = length × width × height.
e|What kind of angle is 135°?|Obtuse|Acute|Right|Reflex|Obtuse angles are between 90° and 180°.
e|A square has a perimeter of 28 cm. How long is each side?|7 cm|14 cm|4 cm|8 cm|A square has 4 equal sides, and 28 ÷ 4 = 7.
e|Three angles meet at a point. Two of them are 90° and 120°. What is the third?|150°|210°|50°|60°|Angles round a point add up to 360°.
e|The point (4, 3) is reflected in the x-axis. Where does it land?|(4, −3)|(−4, 3)|(3, 4)|(−4, −3)|The x-axis goes across, so the point flips from above to below. Only the second number changes sign.
m|A square has a perimeter of 36 cm. What is its area?|81 cm²|36 cm²|144 cm²|324 cm²|Each side is 36 ÷ 4 = 9 cm, and 9 × 9 = 81.
m|A rectangle is three times as long as it is wide. Its perimeter is 40 cm. What is its area?|75 cm²|100 cm²|40 cm²|120 cm²|The perimeter is 8 widths, so the width is 5 cm and the length is 15 cm.
m|An isosceles triangle has two angles of 35°. What is the third angle?|110°|145°|70°|35°|35 + 35 = 70, and 180 − 70 = 110.
m|A 4 cm by 3 cm rectangle is cut from the corner of a 10 cm by 8 cm rectangle. What area is left?|68 cm²|80 cm²|73 cm²|92 cm²|80 − 12 = 68.
m|A right-angled triangle has an angle of 28°. What is the other angle?|62°|152°|72°|52°|The right angle is 90°, so the other two add up to 90°.
m|A floor is 3 m by 2 m. How many tiles that are 50 cm by 20 cm will cover it?|60|6|30|600|6 tiles fit along the 3 m side and 10 along the 2 m side.
m|A rectangle has corners at (−2, 1), (3, 1), (3, 5) and (−2, 5). What is its area in squares?|20|4|9|15|It is 5 across, from −2 to 3, and 4 up, from 1 to 5.
m|A triangle has a base of 12 cm and a height of 5 cm. What is its area?|30 cm²|60 cm²|17 cm²|34 cm²|It is half of a 12 cm by 5 cm rectangle.
m|Three angles of a quadrilateral are 85°, 95° and 110°. What is the fourth?|70°|80°|290°|60°|The angles in a quadrilateral add up to 360°.
m|How many edges does a square-based pyramid have?|8|5|4|12|There are 4 round the base and 4 going up to the point.
m|One angle of a parallelogram is 70°. What is the size of its largest angle?|110°|70°|90°|290°|Angles next to each other in a parallelogram add up to 180°.
m|A cube has a volume of 125 cm³. How long is each side?|5 cm|25 cm|12 cm|15 cm|5 × 5 × 5 = 125.
h|A square has an area of 100 cm². An isosceles triangle with the same perimeter is joined to its top side to make a pentagon. What is the pentagon's perimeter?|60 cm|80 cm|70 cm|50 cm|The square has 10 cm sides, so both perimeters are 40 cm. The triangle's other sides are 15 cm each: 30 + 30 = 60.
h|What is each angle inside a regular pentagon?|108°|72°|120°|90°|A pentagon splits into 3 triangles, so its angles add up to 540°, and 540 ÷ 5 = 108.
h|A circle has its centre at (2, 1) and passes through (2, 6). Which other point is on the circle?|(7, 1)|(7, 6)|(6, 6)|(2, −6)|The radius is 5, and (7, 1) is 5 to the right of the centre.
h|A square and an equilateral triangle are joined along a side. What is the size of the angle made where a corner of each meets?|150°|120°|135°|160°|The square gives 90° and the triangle gives 60°.
h|A 4 cm by 3 cm rectangle is cut from the corner of a 10 cm by 8 cm rectangle. What is the perimeter of the new shape?|36 cm|29 cm|22 cm|43 cm|The two new edges are the same lengths as the edges removed, so the perimeter does not change.
h|A square with an area of 64 cm² is cut into 4 equal strips. What is the perimeter of one strip?|20 cm|8 cm|16 cm|32 cm|The square is 8 cm wide, so each strip is 8 cm by 2 cm.
h|One side of a triangle is extended, making an outside angle of 120°. One of the two inside angles furthest from it is 50°. What is the other one?|70°|60°|10°|80°|The inside angle next to 120° is 60°, and 180 − 60 − 50 = 70.
h|A tank is 50 cm by 40 cm by 30 cm. How many litres does it hold? (1 litre is 1,000 cm³)|60|6|600|120|50 × 40 × 30 = 60,000 cm³.
h|The angles of a triangle are in the ratio 2 : 3 : 4. What is the largest angle?|80°|60°|40°|90°|There are 9 parts of 20°, and 4 × 20 = 80.
h|A wire makes a square with 9 cm sides. It is bent into a rectangle that is 5 cm wide. How long is the rectangle?|13 cm|18 cm|9 cm|16 cm|The wire is 36 cm long. Half of that is 18 cm, and 18 − 5 = 13.
h|A cube is painted, then cut into 8 equal small cubes. How many faces of the small cubes have no paint?|24|0|48|12|There are 8 × 6 = 48 faces, and each small cube has 3 painted ones.
h|One angle of a triangle is 30°. Of the other two, one is twice the size of the other. What is the largest angle?|100°|50°|120°|60°|The other two add up to 150°, which is 3 equal parts of 50°.
`,
  },
  sdata: {
    name: 'Charts, averages and chance',
    rows: `
e|What is the mean of 4, 8 and 6?|6|8|18|9|Add them to get 18, then divide by 3.
e|A pie chart shows 48 pupils. A quarter of it is for packed lunches. How many pupils is that?|12|24|4|16|A quarter of 48 is 12.
e|What is the range of 3, 9, 12 and 5?|9|12|7|2|Range = largest − smallest = 12 − 3.
e|You roll a fair six-sided dice. What is the probability of getting a 4?|1/6|4/6|1/4|1/2|One of the six equal chances is a 4.
e|In a pictogram, one circle stands for 8 books. How many books are 3 1/2 circles?|28|24|32|12|3 circles are 24 books, and half a circle is 4 more.
e|A club had 25 visitors on Monday, 18 on Tuesday and 32 on Wednesday. How many is that altogether?|75|65|77|74|25 + 18 = 43, and 43 + 32 = 75.
e|A spinner has six equal parts marked 1, 1, 2, 3, 3 and 3. Which number is most likely?|3|1|2|They are all equal|3 is on three of the six parts, which is more than any other number.
e|What is the median of 7, 2 and 9?|7|2|6|9|In order they are 2, 7, 9, and the middle one is 7.
e|You roll an ordinary dice. Which of these is certain?|A number less than 7|An even number|A number more than 1|A six|Every number on the dice, from 1 to 6, is less than 7.
e|What is the mode of 5, 6, 6 and 8?|6|5|8|3|The mode is the number that appears most often.
e|A bag holds 5 green and 3 yellow balls. What is the probability of picking a yellow ball?|3/8|3/5|5/8|1/3|There are 8 balls altogether, and 3 of them are yellow.
e|It is −2°C in Leeds and 6°C in Paris. How many degrees colder is it in Leeds?|8|4|6|3|From −2 up to 0 is 2 degrees, and from 0 to 6 is 6 more.
m|The mean of four numbers is 9. Three of them are 7, 8 and 10. What is the fourth?|11|9|8|36|The total must be 4 × 9 = 36, and 36 − 25 = 11.
m|A sorting diagram has two overlapping circles: multiples of 5 and multiples of 2. Which number goes in the overlap?|40|15|8|25|40 is a multiple of both. Numbers in the overlap are multiples of 10.
m|Bag A has balls numbered 1 to 6. Bag B has balls numbered 1 to 15. You pick one ball. Which gives the better chance of a 5?|Bag A|Bag B|Both the same|Impossible to tell|The chance is 1/6 for bag A and 1/15 for bag B.
m|A pie chart shows 60 pupils. The slice for tennis has an angle of 120°. How many chose tennis?|20|30|15|12|120° is a third of 360°, and a third of 60 is 20.
m|You roll two fair dice. What is the probability that both are sixes?|1/36|1/6|1/12|2/6|There are 36 equal outcomes, and only one is a double six.
m|A coin has 2 on one side and 5 on the other. You flip it and spin a fair spinner numbered 1 to 4, then add the two numbers. In 60 tries, how many totals of 6 would you expect?|15|10|20|30|There are 8 outcomes, and 2 + 4 and 5 + 1 make 6. A quarter of 60 is 15.
m|Five children have a mean age of 10. A 14-year-old leaves the group. What is the mean age now?|9|10|8|6|The total was 50. Now it is 36 for 4 children.
m|A spinner has 10 equal parts, and 4 of them say ‘win’. About how many wins would you expect in 50 spins?|20|4|25|40|4/10 of 50 is 20.
m|Cards are numbered 1 to 20. You pick one. What is the probability that it is prime?|2/5|9/20|1/2|1/4|There are 8 primes: 2, 3, 5, 7, 11, 13, 17 and 19. 8/20 = 2/5.
m|Of 40 pupils, 30% walk to school, 18 come by bus and the rest cycle. How many cycle?|10|12|22|8|30% of 40 is 12, and 40 − 12 − 18 = 10.
m|Pupils chose a sport: football 14, tennis 9, swimming 12, rugby 5. What percentage chose swimming?|30%|12%|40%|25%|There are 40 pupils, and 12/40 = 30%.
m|One in every five counters in a bag is blue. What is the probability that a counter is not blue?|4/5|1/5|1/4|5/6|The chances add up to 1, and 1 − 1/5 = 4/5.
h|Nia's mean score in 5 tests is 72. What must she score in the 6th test to make her mean 75?|90|78|75|87|She has 360 so far and needs 6 × 75 = 450.
h|Five consecutive whole numbers have a mean of 14. What is the largest?|16|18|14|15|The mean is the middle number, so they are 12, 13, 14, 15 and 16.
h|Lou has 4 shirts, 3 pairs of shorts and 2 caps. How many different outfits of one of each are there?|24|9|12|14|Multiply the choices: 4 × 3 × 2.
h|Three whole numbers have a mode of 5 and a mean of 6. What is the largest number?|8|7|6|13|Two of them are 5. The total is 18, so the other is 8.
h|The range of some temperatures is 9 degrees. The lowest is −4°C. What is the highest?|5°C|13°C|−13°C|9°C|Go up 9 from −4.
h|You flip two fair coins. What is the probability that they land the same way up?|1/2|1/4|3/4|1/3|The outcomes are HH, HT, TH and TT. Two of the four match.
h|In a class of 32, 20 pupils have a dog, 15 have a cat and 6 have neither. How many have both?|9|3|5|11|32 − 6 = 26 have at least one. 20 + 15 = 35 counts the ones with both twice, and 35 − 26 = 9.
h|You roll two fair dice. What is the probability that they show the same number?|1/6|1/36|1/12|1/3|There are 6 doubles out of 36 outcomes.
h|The probability of picking a red sweet is 2/5. There are 12 red sweets. How many sweets are there altogether?|30|24|60|18|2/5 is 12, so 1/5 is 6 and the whole bag is 30.
h|4 girls have a mean height of 150 cm. 6 boys have a mean height of 145 cm. What is the mean height of all 10?|147 cm|147.5 cm|148 cm|146 cm|The total is 600 + 870 = 1,470 cm, and 1,470 ÷ 10 = 147. There are more boys, so it is nearer 145.
h|A bag has 3 red and 7 blue counters. How many red counters must be added to make the probability of red 1/2?|4|2|7|5|You need as many red as blue, so 7 of each.
h|You pick two of the cards 1, 2, 3 and 4 to make a two-digit number. What is the probability that it is a multiple of 3?|1/3|1/4|1/2|1/6|There are 12 numbers, and 12, 21, 24 and 42 are multiples of 3.
`,
  },
  spuz: {
    name: 'Puzzles and problem solving',
    rows: `
e|What is the largest even number you can make with the digits 3, 6 and 7, using each once?|736|763|673|376|It has to end in 6, so put the 7 first and then the 3.
e|There are 17 children in a queue. Ali has as many children in front of him as behind him. How many are in front?|8|9|7|16|Leave Ali out to get 16, then halve it.
e|A farmer has 5 dogs and 3 geese. How many legs do they have altogether?|26|32|16|22|5 × 4 = 20 and 3 × 2 = 6.
e|Which three different multiples of 5 add up to 30?|5, 10 and 15|10, 10 and 10|5, 5 and 20|5, 10 and 20|5 + 10 + 15 = 30. Two of the other lists repeat a number, and the last adds up to 35.
e|Which calculation makes 15?|20 ÷ 4 × 3|20 − 4 − 3|20 + 4 − 3|20 − 4 + 3|20 ÷ 4 = 5, and 5 × 3 = 15.
e|What is the missing digit? // 4 ? 7 + 286 = 733|4|5|3|6|733 − 286 = 447, so the missing digit is 4.
e|How many two-digit numbers can you make with the digits 1, 2 and 3 if you do not repeat a digit?|6|9|3|12|They are 12, 13, 21, 23, 31 and 32.
e|Today is Tuesday. What day will it be in 30 days?|Thursday|Tuesday|Wednesday|Friday|28 days is exactly 4 weeks, so it is 2 days after Tuesday.
e|A straight fence is 20 m long, with a post every 4 m and one at each end. How many posts are there?|6|5|4|7|There are 5 gaps, and one more post than gaps.
e|Mum is 36. She is four times as old as Sam. How old will Sam be in 3 years?|12|9|39|13|Sam is 36 ÷ 4 = 9 now.
e|What is the smallest whole number that rounds to 50 to the nearest 10?|45|46|49|54|45 is halfway between 40 and 50, and halfway rounds up.
e|Two numbers add up to 15. Their difference is 3. What is the larger number?|9|12|6|10|9 + 6 = 15 and 9 − 6 = 3.
m|There are 22 children in a queue, including Mia. There are twice as many in front of her as behind her. How many are in front?|14|7|15|11|Leave Mia out to get 21. That is 3 equal parts of 7, with 2 parts in front.
m|What is the largest odd number you can make with the digits 2, 5, 7 and 8, using each once?|8,725|8,752|8,527|7,825|It must end in 5 or 7. Ending in 5 lets you keep the 7 further left.
m|Anna has 4 more stickers than Ben. Cara has twice as many as Anna. Cara has 24. How many do they have altogether?|44|40|36|48|Anna has 12 and Ben has 8, and 12 + 8 + 24 = 44.
m|In a 3 by 3 magic square, every row, column and diagonal adds up to 24. What number is in the middle?|8|6|12|9|The middle number is always a third of the total for a line.
m|You write the whole numbers from 1 to 50. How many times do you write the digit 4?|15|14|10|5|There are 5 in the units and 10 in the tens, from 40 to 49. 44 counts twice.
m|Four friends each shake hands once with every other friend. How many handshakes are there?|6|12|16|4|The first shakes 3 hands, the second 2 more and the third 1 more: 3 + 2 + 1 = 6.
m|Two numbers multiply to make 48 and add up to 16. What is the larger number?|12|8|24|16|4 × 12 = 48 and 4 + 12 = 16.
m|Which number between 40 and 60 is a multiple of both 4 and 7?|56|42|48|49|It must be a multiple of 28, and 2 × 28 = 56.
m|3 apples balance 2 pears. 1 pear balances 6 plums. How many plums balance 1 apple?|4|9|3|12|2 pears balance 12 plums, so 3 apples balance 12 plums.
m|A snail is at the bottom of a 10 m well. Each day it climbs 3 m, and each night it slips back 2 m. On which day does it get out?|Day 8|Day 10|Day 7|Day 5|After 7 days and nights it is at 7 m. On day 8 it climbs the last 3 m.
m|You open a book. The two page numbers add up to 93. What is the larger one?|47|46|48|45|The pages are next to each other, so they are 46 and 47.
m|What is the missing number? // 6 × ____ = 100 − 16|14|16|12|84|100 − 16 = 84, and 84 ÷ 6 = 14.
h|A country has only 4p and 7p stamps. What is the largest total that you cannot make?|17p|13p|10p|29p|You can make 18p, 19p, 20p and 21p, and adding 4p stamps makes everything above. 17p is impossible.
h|You use the digits 1, 3, 4 and 8 once each. What is the largest multiple of 4 you can make?|3,184|8,431|8,314|3,148|A multiple of 4 has its last two digits in the 4 times table. Here they must be 48 or 84.
h|How many two-digit numbers are exactly 4 times the sum of their digits?|4|1|2|9|They are 12, 24, 36 and 48. For example, 4 × (4 + 8) = 48.
h|A 20-question quiz gives 3 points for a right answer, −1 for a wrong one and 0 for a pass. Eva scores 50. How many did she get right?|17|16|18|15|17 right is 51, less 1 wrong is 50, with 2 passes. 18 right would need 4 wrong, which is too many questions.
h|You walk along the lines of a grid, moving only right or down. How many ways are there to go 2 right and 2 down?|6|4|8|5|They are RRDD, RDRD, RDDR, DRRD, DRDR and DDRR.
h|Four squares are joined in a row. How many rectangles of any size, including squares, can you find?|10|4|5|8|There are 4 of length 1, 3 of length 2, 2 of length 3 and 1 of length 4.
h|How many numbers from 1 to 100 can be divided exactly by both 3 and 4?|8|12|7|58|They are the multiples of 12, and 8 × 12 = 96.
h|How many three-digit numbers can you make from the cards 0, 1, 2 and 4, using each card at most once?|18|24|12|27|The first digit cannot be 0, so there are 3 choices, then 3, then 2.
h|Dad is 37. In 5 years he will be three times as old as Leo. How old is Leo now?|9|14|12|11|Dad will be 42, so Leo will be 14. Now he is 5 years younger.
h|It takes 12 minutes to saw a log into 5 pieces. At the same speed, how long does it take to saw one into 10 pieces?|27 minutes|24 minutes|30 minutes|20 minutes|5 pieces need 4 cuts, so each cut takes 3 minutes. 10 pieces need 9 cuts.
h|What is the smallest number above 2 that leaves remainder 2 when divided by 3, 4 or 5?|62|60|32|122|Take the lowest common multiple of 3, 4 and 5, which is 60, and add 2.
h|How many three-digit numbers have digits that add up to 3?|6|3|5|10|They are 102, 111, 120, 201, 210 and 300.
`,
  },
};
