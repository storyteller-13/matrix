/**
 * Quotes –  my personal curated list for the quotes panel.
 *
 * Every quote is { text, author, type }. `type` is one of the ids in window.QUOTE_TYPES below
 * (my own quotes are 'friends'). `make feeds` writes them, with their types, to feeds/quotes.json,
 * which is what other projects read.
 */

window.QUOTE_TYPES = [
    { id: 'philosophy', label: 'philosophy' },
    { id: 'spirituality', label: 'spirituality' },
    { id: 'politics', label: 'politics' },
    { id: 'science', label: 'science' },
    { id: 'technology', label: 'technology' },
    { id: 'strategy', label: 'strategy' },
    { id: 'literature', label: 'literature' },
    { id: 'psychology', label: 'psychology' },
    { id: 'friends', label: 'friends' },
];

window.QUOTES = [

    // confucius
    { text: 'we have two lives, and the second begins when we realize we only have one.', author: 'confucius', type: 'philosophy' },
    { text: 'pure perfection can be found only in god; one\'s life consists of becoming closer to god.', author: 'confucius', type: 'philosophy' },
    { text: 'you can achieve wisdom in three ways. the first is meditation — the most noble. the second is imitation — the easiest. the third is experience — the most difficult.', author: 'confucius', type: 'philosophy' },
    { text: 'when an arrow does not hit its target, the marksman blames himself, not another person. a wise man behaves in the same way.', author: 'confucius', type: 'philosophy' },

    // dalai lama
    { text: 'happiness is not something ready made. it comes from your own actions.', author: 'dalai lama xiv', type: 'spirituality' },

    // lao tzu
    { text: 'knowing others is intelligence; knowing yourself is true wisdom.', author: 'lao tzu', type: 'philosophy' },
    { text: 'to be strong, you have to be like water.', author: 'lao tzu', type: 'philosophy' },
    { text: 'heaven and earth are eternal because they do not exist for themselves. in the same way, a truly holy person does not live for himself, and therefore he can become eternal, and can achieve anything.', author: 'lao tzu', type: 'philosophy' },
    { text: 'thirty spokes share the wheel\'s hub, but it is the hole in the center that provides its usefulness.', author: 'lao tzu', type: 'philosophy' },
    { text: 'abstention should be a habit in your life; it should support you in your virtues. for he who is resolute in goodness, there is nothing that he could not overcome.', author: 'lao tzu', type: 'philosophy' },

    // rumi
    { text: 'what you seek is seeking you.', author: 'rumi', type: 'spirituality' },
    { text: 'your task is not to seek for love, but merely to seek and find all the barriers within yourself that you have built against it.', author: 'rumi', type: 'spirituality' },
    { text: 'yesterday i was clever, so i wanted to change the world. today i am wise, so i am changing myself.', author: 'rumi', type: 'spirituality' },
    { text: 'out beyond ideas of wrongdoing and rightdoing, there is a field. i\'ll meet you there.', author: 'rumi', type: 'spirituality' },
    { text: 'silence is the language of god, all else is poor translation.', author: 'rumi', type: 'spirituality' },
    { text: 'do not feel lonely. the entire universe is inside you.', author: 'rumi', type: 'spirituality' },
    { text: 'the wound is the place where the light enters you.', author: 'rumi', type: 'spirituality' },
    { text: 'wherever you are, and whatever you do, be in love.', author: 'rumi', type: 'spirituality' },
    { text: 'as you start to walk on the way, the way appears.', author: 'rumi', type: 'spirituality' },
    { text: 'let yourself be silently drawn by the strange pull of what you really love. it will not lead you astray.', author: 'rumi', type: 'spirituality' },
    { text: 'set your life on fire. seek those who fan your flames.', author: 'rumi', type: 'spirituality' },
    { text: 'lovers don\'t finally meet somewhere. they\'re in each other all along.', author: 'rumi', type: 'spirituality' },
    { text: 'stop acting so small. you are the universe in ecstatic motion.', author: 'rumi', type: 'spirituality' },
    { text: 'why are you so busy with this or that or good or bad; pay attention to how things blend.', author: 'rumi', type: 'spirituality' },
    { text: 'where there is ruin, there is hope for a treasure.', author: 'rumi', type: 'spirituality' },

    // kierkegaard
    { text: 'life must be understood backward. but it must be lived forward.', author: 'søren kierkegaard', type: 'philosophy' },
    { text: 'the paradox is the source of the thinker\'s passion, and the thinker without a paradox is like a lover without feeling: a paltry mediocrity.', author: 'søren kierkegaard', type: 'philosophy' },

    // nietzsche
    { text: 'to live is to suffer, to survive is to find some meaning in the suffering.', author: 'friedrich nietzsche', type: 'philosophy' },
    { text: 'one must still have chaos in oneself to be able to give birth to a dancing star.', author: 'friedrich nietzsche', type: 'philosophy' },
    { text: 'in every real man a child is hidden that wants to play.', author: 'friedrich nietzsche', type: 'philosophy' },

    // joseph campbell
    { text: 'the cave you fear to enter holds the treasure you seek.', author: 'joseph campbell', type: 'spirituality' },

    // buddha
    { text: 'what we think, we become.', author: 'buddha', type: 'spirituality' },
    { text: 'the mind is everything. what you think you become.', author: 'buddha', type: 'spirituality' },
    { text: 'a man who starts to live for his soul is like a man who brings a lantern into a dark house. the darkness disappears at once. you have to be persistent in this, and your soul will have this light.', author: 'buddha', type: 'spirituality' },

    // mahatma gandhi
    { text: 'whatever you do will be insignificant, but it is very important that you do it.', author: 'mahatma gandhi', type: 'politics' },

    // carl jung
    { text: 'even a happy life cannot be without a measure of darkness.', author: 'carl jung', type: 'psychology' },
    { text: 'freedom of will is the ability to do gladly that which i must do.', author: 'carl jung', type: 'psychology' },

    // sigmund freud
    { text: 'from error to error one discovers the entire truth.', author: 'sigmund freud', type: 'psychology' },

    // jp sartre
    { text: 'man is condemned to be free.', author: 'jean-paul sartre', type: 'philosophy' },
    { text: 'existence precedes essence.', author: 'jean-paul sartre', type: 'philosophy' },
    { text: 'hell is — other people!', author: 'jean-paul sartre', type: 'philosophy' },
    { text: 'freedom is what you do with what’s been done to you.', author: 'jean-paul sartre', type: 'philosophy' },
    { text: 'we are our choices.', author: 'jean-paul sartre', type: 'philosophy' },
    { text: 'if you are lonely when you are alone, you are in bad company.', author: 'jean-paul sartre', type: 'philosophy' },
    { text: 'everything has been figured out, except how to live.', author: 'jean-paul sartre', type: 'philosophy' },
    { text: 'life begins on the other side of despair.', author: 'jean-paul sartre', type: 'philosophy' },
    { text: 'only the guy who isn’t rowing has time to rock the boat.', author: 'jean-paul sartre', type: 'philosophy' },
    { text: 'i am no longer a child, and i am not yet an adult.', author: 'jean-paul sartre', type: 'philosophy' },

    // aristotle
	{ text: 'we are what we repeatedly do. excellence, then, is not an act, but a habit.', author: 'aristotle', type: 'philosophy' },
    { text: 'then, as in the case of an archer, there must be some end at which we aim, and we shall be more likely to hit the mark if we have a target.', author: 'aristotle', type: 'philosophy' },
	{ text: 'man is by nature a political animal.', author: 'aristotle', type: 'philosophy' },
	{ text: 'the whole is greater than the sum of its parts.', author: 'aristotle', type: 'philosophy' },
	{ text: 'wishing to be friends is quick work, but friendship is a slow-ripening fruit.', author: 'aristotle', type: 'philosophy' },
	{ text: 'it is the nature of desire not to be satisfied.', author: 'aristotle', type: 'philosophy' },
	{ text: 'the antidote for fifty enemies is one friend.', author: 'aristotle', type: 'philosophy' },
	{ text: 'in all things of nature there is something of the marvelous.', author: 'aristotle', type: 'philosophy' },
	{ text: 'a friend to all is a friend to none.', author: 'aristotle', type: 'philosophy' },
	{ text: 'the energy of the mind is the essence of life.', author: 'aristotle', type: 'philosophy' },
	{ text: 'nature does nothing in vain.', author: 'aristotle', type: 'philosophy' },
	{ text: 'patience is bitter, but its fruit is sweet.', author: 'aristotle', type: 'philosophy' },
	{ text: 'those who educate children well are more to be honored than they who produce them.', author: 'aristotle', type: 'philosophy' },
	{ text: 'the educated differ from the uneducated as much as the living from the dead.', author: 'aristotle', type: 'philosophy' },
	{ text: 'the ultimate value of life depends upon awareness and the power of contemplation.', author: 'aristotle', type: 'philosophy' },
	{ text: 'through discipline comes freedom.', author: 'aristotle', type: 'philosophy' },
	{ text: 'flourishing (eudaimonia) is the highest good.', author: 'aristotle', type: 'philosophy' },
	{ text: 'the good for man is an activity of the soul in accordance with virtue.', author: 'aristotle', type: 'philosophy' },
	{ text: 'the happy life is thought to be virtuous; now a virtuous life requires exertion.', author: 'aristotle', type: 'philosophy' },
	{ text: 'the life of contemplation is best and happiest.', author: 'aristotle', type: 'philosophy' },
	{ text: 'we become just by doing just acts, temperate by doing temperate acts, brave by doing brave acts.', author: 'aristotle', type: 'philosophy' },
	{ text: 'excellence is an art won by training and habituation.', author: 'aristotle', type: 'philosophy' },
	{ text: 'it is well to be up before daybreak, for such habits contribute to health, wealth, and wisdom.', author: 'aristotle', type: 'philosophy' },
	{ text: 'the virtue of justice is thought to be the sum of all virtues.', author: 'aristotle', type: 'philosophy' },
	{ text: 'knowing yourself is the beginning of all wisdom.', author: 'aristotle', type: 'philosophy' },
	{ text: 'he who has overcome his fears will truly be free.', author: 'aristotle', type: 'philosophy' },
	{ text: 'quality is not an act, it is a habit.', author: 'aristotle', type: 'philosophy' },
	{ text: 'virtue is the golden mean between two vices, the one of excess and the other of deficiency.', author: 'aristotle', type: 'philosophy' },
	{ text: 'educating the mind without educating the heart is no education at all.', author: 'aristotle', type: 'philosophy' },
	{ text: 'to function well is the characteristic end of every thing, as sight is of the eye.', author: 'aristotle', type: 'philosophy' },
	{ text: 'pleasure in the job puts perfection in the work.', author: 'aristotle', type: 'philosophy' },
    { text: 'hope is a waking dream.', author: 'aristotle', type: 'philosophy' },

    // miyamoto musashi
    { text: 'to become the enemy, see yourself as the enemy of the enemy.', author: 'miyamoto musashi', type: 'strategy' },
    { text: 'there is nothing outside of yourself that can ever enable you to get better, stronger, richer, or smarter. everything is within. seek nothing outside of yourself.', author: 'miyamoto musashi', type: 'strategy' },
    { text: 'do nothing that is of no use.', author: 'miyamoto musashi', type: 'strategy' },
    { text: 'if you wish to control others you must first control yourself.', author: 'miyamoto musashi', type: 'strategy' },
    { text: 'you must understand that there is more than one path to the top of the mountain.', author: 'miyamoto musashi', type: 'strategy' },
    { text: 'you can only fight the way you practice.', author: 'miyamoto musashi', type: 'strategy' },
    { text: 'step by step, walk the thousand-mile road.', author: 'miyamoto musashi', type: 'strategy' },
    { text: 'it may seem difficult at first, but everything is difficult at first.', author: 'miyamoto musashi', type: 'strategy' },
    { text: 'to win any battle, you must fight as if you are already dead.', author: 'miyamoto musashi', type: 'strategy' },
    { text: 'today is victory over yourself of yesterday; tomorrow is your victory over lesser men.', author: 'miyamoto musashi', type: 'strategy' },
    { text: 'think lightly of yourself and deeply of the world.', author: 'miyamoto musashi', type: 'strategy' },
    { text: 'no fear, no hesitation, no surprise, no doubt.', author: 'miyamoto musashi', type: 'strategy' },
    { text: 'it is difficult to understand the universe if you only study one planet.', author: 'miyamoto musashi', type: 'strategy' },
    { text: 'truth is not what you want it to be; it is what it is, and you must bend to its power or live a lie.', author: 'miyamoto musashi', type: 'strategy' },
    { text: 'all men are the same except for their belief in their own selves, regardless of what others may think of them.', author: 'miyamoto musashi', type: 'strategy' },
    { text: 'if you do not control the enemy, the enemy will control you.', author: 'miyamoto musashi', type: 'strategy' },
    { text: 'in battle, if you make your opponent flinch, you have already won.', author: 'miyamoto musashi', type: 'strategy' },
    { text: 'respect the gods, without relying on their help.', author: 'miyamoto musashi', type: 'strategy' },
    { text: 'if you know the way broadly you will see it in everything.', author: 'miyamoto musashi', type: 'strategy' },
    { text: 'the purpose of today\'s training is to defeat yesterday\'s understanding.', author: 'miyamoto musashi', type: 'strategy' },
    { text: 'do not waste time idling or thinking after you have set your goals.', author: 'miyamoto musashi', type: 'strategy' },
    { text: 'fixation is the way to death. fluidity is the way to life.', author: 'miyamoto musashi', type: 'strategy' },
    { text: 'the way is in training.', author: 'miyamoto musashi', type: 'strategy' },
    { text: 'do not regret what you have done.', author: 'miyamoto musashi', type: 'strategy' },
    { text: 'accept everything just the way it is.', author: 'miyamoto musashi', type: 'strategy' },
    { text: 'the only reason a warrior is alive is to fight, and the only reason a warrior fights is to win.', author: 'miyamoto musashi', type: 'strategy' },
    { text: 'know your enemy, know his sword.', author: 'miyamoto musashi', type: 'strategy' },
    { text: 'true warriors are fierce because their training is fierce.', author: 'miyamoto musashi', type: 'strategy' },
    { text: 'perceive that which cannot be seen with the eye.', author: 'miyamoto musashi', type: 'strategy' },
    { text: 'generally speaking, the way of the warrior is resolute acceptance of death.', author: 'miyamoto musashi', type: 'strategy' },
    { text: 'the path that leads to truth is littered with the bodies of the ignorant.', author: 'miyamoto musashi', type: 'strategy' },
    { text: 'develop intuitive judgement and understanding for everything.', author: 'miyamoto musashi', type: 'strategy' },
    { text: 'as far as i\'m concerned, i regret nothing.', author: 'miyamoto musashi', type: 'strategy' },
    { text: 'in time, all things work to your advantage when you pursue them with an open heart.', author: 'miyamoto musashi', type: 'strategy' },
    { text: 'see to it that you temper yourself with one thousand days of practice, and refine yourself with ten thousand days of training.', author: 'miyamoto musashi', type: 'strategy' },
    { text: 'you win battles by knowing the enemy\'s timing, and using a timing which the enemy does not expect.', author: 'miyamoto musashi', type: 'strategy' },
    { text: 'perception is strong and sight weak. in strategy it is important to see distant things as if they were close and to take a distanced view of close things.', author: 'miyamoto musashi', type: 'strategy' },
    { text: 'water adopts the shape of its receptacle, it is sometimes a trickle and sometimes a wild sea.', author: 'miyamoto musashi', type: 'strategy' },
    { text: 'both in fighting and in everyday life you should be determined though calm.', author: 'miyamoto musashi', type: 'strategy' },
    { text: 'many things can cause a loss of balance. one cause is danger, another is hardship, and another is surprise.', author: 'miyamoto musashi', type: 'strategy' },
    { text: 'to renew, when we are deadlocked with the enemy, means that without changing our circumstance we change our spirit and win through a different technique.', author: 'miyamoto musashi', type: 'strategy' },
    { text: 'when you have mastered the way of strategy you can suddenly make your body like a rock, and ten thousand things cannot touch you.', author: 'miyamoto musashi', type: 'strategy' },
    { text: 'by knowing things that exist, you can know that which does not exist. that is the void.', author: 'miyamoto musashi', type: 'strategy' },
    { text: 'in the void is virtue, and no evil. wisdom has existence, principle has existence, the way has existence, spirit is nothingness.', author: 'miyamoto musashi', type: 'strategy' },
    
    // socrates
    { text: 'the only true wisdom is in knowing you know nothing.', author: 'socrates', type: 'philosophy' },
    { text: 'the unexamined life is not worth living.', author: 'socrates', type: 'philosophy' },
    { text: 'the most important personal virtue, of course, is justice, which he conceives of as each part of the soul doing its own work: reason, not appetite or spirit, governs the just soul', author: 'socrates', type: 'philosophy' },
    { text: 'hope cherishes the soul of him who lives in justice and holiness, and is the nurse of his age and the companion of his journey;– hope which is mightiest to sway the restless soul of man.', author: 'socrates', type: 'philosophy' },
    { text: 'i know not what justice is, and therefore i am not likely to know whether it is or is not a virtue, nor can i say whether the just man is happy or unhappy.', author: 'socrates', type: 'philosophy' },
    { text: 'we divide the soul into three parts; and distinguished the several natures of justice, temperance, courage, and wisdom', author: 'socrates', type: 'philosophy' },
    { text: 'freedom is the glory of the state', author: 'socrates', type: 'philosophy' },
    { text: 'those then who know not wisdom and virtue, and are always busy with gluttony and sensuality, go down and up again as far as the mean; and in this region they move at random throughout life, but they never pass into the true upper world', author: 'socrates', type: 'philosophy' },
    { text: 'the one who does injustice is more wretched than the one who suffers it.', author: 'socrates', type: 'philosophy' },

    // plato
    { text: 'and they see only their own shadows, or the shadows of one another, which the fire throws on the opposite wall of the cave?', author: 'plato', type: 'philosophy' },
    { text: 'love is the desire for the perpetual possession of the good.', author: 'plato', type: 'philosophy' },

    // seneca
    { text: 'we suffer more often in imagination than in reality.', author: 'seneca', type: 'philosophy' },
    { text: 'luck is what happens when preparation meets opportunity.', author: 'seneca', type: 'philosophy' },
    { text: 'it is not that we have a short time to live, but that we waste a lot of it.', author: 'seneca', type: 'philosophy' },
    { text: 'as is a tale, so is life: not how long it is, but how good it is, is what matters.', author: 'seneca', type: 'philosophy' },
    { text: 'we are more often frightened than hurt; and we suffer more from imagination than from reality.', author: 'seneca', type: 'philosophy' },
    { text: 'it is the power of the mind to be unconquerable.', author: 'seneca', type: 'philosophy' },
    { text: 'while we are postponing, life speeds by.', author: 'seneca', type: 'philosophy' },
    { text: 'difficulties strengthen the mind, as labour does the body.', author: 'seneca', type: 'philosophy' },
    { text: 'true happiness is to enjoy the present, without anxious dependence upon the future.', author: 'seneca', type: 'philosophy' },
    { text: 'we learn not in the school, but in life.', author: 'seneca', type: 'philosophy' },
    { text: 'it is not the man who has too little, but the man who craves more, that is poor.', author: 'seneca', type: 'philosophy' },
    { text: 'we are always complaining that our days are few, and acting as though there would be no end of them.', author: 'seneca', type: 'philosophy' },
    { text: 'life is very short and anxious for those who forget the past, neglect the present, and fear the future.', author: 'seneca', type: 'philosophy' },
    { text: 'we are not given a short life but we make it short, and we are not ill-supplied but wasteful of it.', author: 'seneca', type: 'philosophy' },
    { text: 'it does not matter what you bear, but how you bear it.', author: 'seneca', type: 'philosophy' },
    { text: 'begin at once to live, and count each separate day as a separate life.', author: 'seneca', type: 'philosophy' },
    { text: 'a gem cannot be polished without friction, nor a man perfected without trials.', author: 'seneca', type: 'philosophy' },

    // marcus aurelius
    { text: 'you have power over your mind—not outside events. realize this, and you will find strength.', author: 'marcus aurelius', type: 'philosophy' },
    { text: 'the happiness of your life depends upon the quality of your thoughts.', author: 'marcus aurelius', type: 'philosophy' },
    { text: 'waste no more time arguing about what a good man should be. be one.', author: 'marcus aurelius', type: 'philosophy' },
    { text: 'when you arise in the morning, think of what a precious privilege it is to be alive.', author: 'marcus aurelius', type: 'philosophy' },
    { text: 'accept the things to which fate binds you, and love the people with whom fate brings you together.', author: 'marcus aurelius', type: 'philosophy' },
    { text: 'the best revenge is not to be like your enemy.', author: 'marcus aurelius', type: 'philosophy' },
    { text: 'it is not death that a man should fear, but he should fear never beginning to live.', author: 'marcus aurelius', type: 'philosophy' },
    { text: 'very little is needed to make a happy life; it is all within yourself.', author: 'marcus aurelius', type: 'philosophy' },
    { text: 'loss is nothing else but change, and change is nature\'s delight.', author: 'marcus aurelius', type: 'philosophy' },
    { text: 'think of the life you have lived until now as over and, as a dead man, see what\'s left as a bonus.', author: 'marcus aurelius', type: 'philosophy' },
    { text: 'the object of life is not to be on the side of the majority, but to escape finding oneself in the ranks of the insane.', author: 'marcus aurelius', type: 'philosophy' },
    { text: 'how much more grievous are the consequences of anger than the causes of it.', author: 'marcus aurelius', type: 'philosophy' },
    { text: 'when you have done a good act and another has received it, why do you look for a third thing besides—to pass for a doer of good?', author: 'marcus aurelius', type: 'philosophy' },
    { text: 'look back over the past, with its changing empires that rose and fell, and you can foresee the future too.', author: 'marcus aurelius', type: 'philosophy' },
    { text: 'dwell on the beauty of life. watch the stars, and see yourself running with them.', author: 'marcus aurelius', type: 'philosophy' },
    { text: 'the universe is change; our life is what our thoughts make it.', author: 'marcus aurelius', type: 'philosophy' },
    { text: 'it is in your power to withdraw yourself whenever you desire. perfect tranquillity within consists in the good ordering of the mind.', author: 'marcus aurelius', type: 'philosophy' },
    { text: 'nowhere can man find a quieter or more untroubled retreat than in his own soul.', author: 'marcus aurelius', type: 'philosophy' },
    { text: 'begin each day by telling yourself: today i shall be meeting with interference, ingratitude, arrogance, disloyalty, ill-will, and selfishness.', author: 'marcus aurelius', type: 'philosophy' },
    { text: 'the best answer to anger is silence.', author: 'marcus aurelius', type: 'philosophy' },
    { text: 'confine yourself to the present.', author: 'marcus aurelius', type: 'philosophy' },
    { text: 'the soul becomes dyed with the color of its thoughts.', author: 'marcus aurelius', type: 'philosophy' },

    // st. paul
    { text: 'for i am convinced that neither death nor life, nor angels nor rulers, nor things present nor things to come, nor powers, nor height nor depth, nor anything else in all creation, will be able to separate us from the love of god.', author: 'st. paul', type: 'spirituality' },
    { text: 'rejoice in the lord always; again i will say, rejoice.', author: 'st. paul', type: 'spirituality' },
    { text: 'do not be anxious about anything, but in everything by prayer and supplication with thanksgiving let your requests be made known to god.', author: 'st. paul', type: 'spirituality' },
    { text: 'and now faith, hope, and love abide, these three; and the greatest of these is love.', author: 'st. paul', type: 'spirituality' },
    { text: 'love is patient and kind; love does not envy or boast; it is not arrogant or rude.', author: 'st. paul', type: 'spirituality' },
    { text: 'for we walk by faith, not by sight.', author: 'st. paul', type: 'spirituality' },
    { text: 'i can do all things through him who strengthens me.', author: 'st. paul', type: 'spirituality' },
    { text: 'for the fruit of the spirit is love, joy, peace, patience, kindness, goodness, faithfulness, gentleness, self-control.', author: 'st. paul', type: 'spirituality' },
    { text: 'let us not grow weary of doing good, for in due season we will reap, if we do not give up.', author: 'st. paul', type: 'spirituality' },
    { text: 'do not be conformed to this world, but be transformed by the renewal of your mind.', author: 'st. paul', type: 'spirituality' },
    { text: 'for we are his workmanship, created in christ jesus for good works.', author: 'st. paul', type: 'spirituality' },
    { text: 'whatever is true, whatever is honorable, whatever is just, whatever is pure, whatever is lovely, whatever is commendable — if there is any excellence, if there is anything worthy of praise, think about these things.', author: 'st. paul', type: 'spirituality' },
    { text: 'death is swallowed up in victory.', author: 'st. paul', type: 'spirituality' },

    // robert greene
    { text: 'no calling is superior to another. what matters is that it be tied to a personal need and inclination, and that your energy moves you toward improvement and continuous learning from experience.', author: 'robert greene', type: 'strategy' },
    { text: 'see the person, not the myth. imagine him or her as a child, as someone riddled with insecurities. cutting the other person down to size will help you keep your mental balance.', author: 'robert greene', type: 'strategy' },
    { text: 'a bold act requires a high degree of confidence. people who are the targets of an audacious act, or who witness it, cannot help but believe that such confidence is real and justified.', author: 'robert greene', type: 'strategy' },
    { text: 'a bold act can put people on their heels and eliminate obstacles. in this way, it creates its own favorable circumstances.', author: 'robert greene', type: 'strategy' },
    { text: 'in the face of the sublime, we feel a shiver, a foretaste of death itself, something too large for our minds to encompass. and for a moment it shakes us out of our smugness and releases us from the deathlike grip of habit and banality.', author: 'robert greene', type: 'strategy' },

    // ryan holiday
    { text: 'humble. humble even if you have achieved an impressive amount, even if you have done many impressive things.', author: 'ryan holiday', type: 'philosophy' },
    { text: 'we must live while we can, live while we are dying, take the present before it becomes the past.', author: 'ryan holiday', type: 'philosophy' },
    { text: "the impediment to action advances action. what stands in the way becomes the way.", author: "ryan holiday", type: 'philosophy' },
    { text: "act with a 'reverse clause,' so there is always a way out or another route to get where you need to go. expect setbacks and problems — they are never permanent. what impedes us can empower us.", author: "ryan holiday", type: 'philosophy' },
    { text: "whatever we face, we have a choice: will we be blocked by obstacles, or will we advance through and over them?", author: "ryan holiday", type: 'philosophy' },
    { text: "great individuals, like great companies, find a way to transform weakness into strength.", author: "ryan holiday", type: 'philosophy' },
    { text: "like oxygen to a fire, obstacles became fuel for ambition. every impediment only made the fire within burn more fiercely.", author: "ryan holiday", type: 'philosophy' },
    { text: "it is not enough to think, 'this isn't so bad.' learn to see every obstacle as something that must be good — an opportunity to gain a foothold, move forward, or find a better direction.", author: "ryan holiday", type: 'philosophy' },
    { text: "don't merely be positive; be endlessly creative and opportunistic.", author: "ryan holiday", type: 'philosophy' },
    { text: "every great victory — in politics, business, art, or seduction — came from solving difficult problems with creativity, focus, and courage. obstacles teach us how to reach our goals.", author: "ryan holiday", type: 'philosophy' },
    { text: "you will encounter fair and unfair obstacles throughout life. what matters is not the obstacle itself, but how you perceive it, respond to it, and maintain your composure.", author: "ryan holiday", type: 'philosophy' },
    { text: "others may imprison us, label us, or take away our possessions, but they can never control our thoughts, beliefs, or reactions.", author: "ryan holiday", type: 'philosophy' },
    { text: "defiance and acceptance belong together. there is always a countermove, another path, or a way through. there is no reason to panic. the way exists for those willing to find it.", author: "ryan holiday", type: 'philosophy' },
    { text: "if your nerve holds, then nothing of real consequence has happened. your perception determines its significance.", author: "ryan holiday", type: 'philosophy' },
    { text: "panic causes mistakes. people override systems, ignore procedures, abandon plans, and lose the ability to think clearly.", author: "ryan holiday", type: 'philosophy' },
    { text: "obstacles stir emotion, but we overcome them only by keeping those emotions under control. the greeks called this apatheia.", author: "ryan holiday", type: 'philosophy' },
    { text: "remind yourself: 'i am in control, not my emotions. i see what is really happening. i will not become excited or upset.'", author: "ryan holiday", type: 'philosophy' },
    { text: "we cannot change the obstacles themselves, but we can change our perspective. perspective changes how obstacles appear.", author: "ryan holiday", type: 'philosophy' },
    { text: "the struggle against an obstacle inevitably raises us to a higher level. the greater the struggle, the greater the growth. the obstacle is an advantage, not adversity.", author: "ryan holiday", type: 'philosophy' },
    { text: "focus on the poorly wrapped, seemingly undesirable present you have been given. beneath the packaging often lies exactly what you need — a gift of great value.", author: "ryan holiday", type: 'philosophy' },
    { text: "life is not about what happens to you or where you came from. it is about what you do with what happens and what you've been given.", author: "ryan holiday", type: 'philosophy' },
    { text: "extraordinary achievements come from using everything to your advantage.", author: "ryan holiday", type: 'philosophy' },
    { text: "we do not have the luxury of running away or hiding. we must lean into the obstacle and transform it.", author: "ryan holiday", type: 'philosophy' },
    { text: "it is supposed to be difficult. your first attempts will not succeed. it will demand much of you — but energy is renewable. you can always find more.", author: "ryan holiday", type: 'philosophy' },
    { text: "right action — unselfish, dedicated, masterful, and creative — is one answer to the meaning of life. it is how every obstacle becomes an opportunity.", author: "ryan holiday", type: 'philosophy' },
    { text: "adversity can harden you, or it can soften and improve you — if you allow it.", author: "ryan holiday", type: 'philosophy' },
    { text: "do not waste a crisis feeling sorry for yourself, exhausted, or disappointed. life rewards boldness and favors courage.", author: "ryan holiday", type: 'philosophy' },
    { text: "leadership demands determination and energy. sometimes a leader's greatest responsibility is simply to endure and provide strength during difficult times.", author: "ryan holiday", type: 'philosophy' },
    { text: "personal struggles prepare us to lead others through theirs.", author: "ryan holiday", type: 'philosophy' },
    { text: "after losing their homeland and temples, the jewish people rebuilt inwardly. their temple became one of the mind — available wherever they went, despite hardship or persecution. inner strength became their sanctuary.", author: "ryan holiday", type: 'philosophy' },
    { text: "your obstacle may not be as severe, but it is still real and outside your control. it deserves only one response: a smile.", author: "ryan holiday", type: 'philosophy' },
    { text: "remember that life is a marathon, not a sprint. conserve your energy. every battle prepares you for the next. keep every challenge in perspective.", author: "ryan holiday", type: 'philosophy' },
    { text: "nature never stops. just as one obstacle is overcome, another appears. that is what makes life interesting — and what creates opportunity. life is a continual process of breaking through obstacles.", author: "ryan holiday", type: 'philosophy' },
    { text: "if even mortality can be turned into something meaningful, then every obstacle contains value waiting to be discovered.", author: "ryan holiday", type: 'philosophy' },
    { text: "we cannot choose what happens to us, but we can choose our response. why choose anything but the best? amor fati — love of fate — is the proper answer.", author: "ryan holiday", type: 'philosophy' },
    { text: "see things as they are. do what you can. endure what you must. what once blocked the path becomes the path. what impeded action now advances action. the obstacle is the way.", author: "ryan holiday", type: 'philosophy' },

    // terrence deacon
    { text: 'the attraction of discovering the most elegant way of dividing up the mind into two major complementary cognitive systems is almost irresistible.', author: 'terrence w. deacon', type: 'science' },
    { text: 'learning is, at its base, a function of the probability of correlations between things, from the synaptic level to the behavioral level. past correlations tend to be predictive of future correlations.', author: 'terrence w. deacon', type: 'science' },
    { text: 'a competence is an available skill, normally one learned or acquired previously. so by analogy an innate language competence is an ability to perform certain language tasks as though they had previously been learned.', author: 'terrence w. deacon', type: 'science' },
    { text: 'languages are abstractions. they are fuzzy collections of behaviors that happen to be reasonably well described by logical rule systems.', author: 'terrence w. deacon', type: 'science' },

    // jean jacques rousseau
    { text: 'the human understanding is greatly indebted to the passions.', author: 'jean jacques rousseau', type: 'politics' },

    // kant
    { text: 'as we bring up our children, we have to remember that we are caretakers of the future. by improving their education, we improve the future of mankind, the future of this world.', author: 'immanuel kant', type: 'philosophy' },
    { text: 'science is organized knowledge. wisdom is organized life.', author: 'immanuel kant', type: 'philosophy' },
    { text: 'sin is a state of mind in which one’s instincts are pitted against reason.', author: 'immanuel kant', type: 'philosophy' },

    // goethe
    { text: 'when an idea is wanting, a word can always be found to take its place.', author: 'goethe', type: 'literature' },

    // oscar wilde
    { text: 'nothing that is worth knowing can be taught.', author: 'oscar wilde', type: 'literature' },
    { text: 'yes: i am a dreamer. for a dreamer is one who can only find his way by moonlight, and his punishment is that he sees the dawn before the rest of the world.', author: 'oscar wilde', type: 'literature' },

    // arthur c clarke
    { text: 'if a scientist says that something is possible she is almost certainly right, but if she says that it is impossible, she is very probably wrong.', author: 'arthur c. clarke', type: 'literature' },

    // niccolò machiavelli
    { text: 'there is nothing more difficult to take in hand, more perilous to conduct, or more uncertain in its success, than to take the lead in the introduction of a new order of things.', author: 'niccolò machiavelli', type: 'politics' },

    // schopenhauer
    { text: 'a constant flow of thoughts expressed by other people can stop and deaden your own thought and your own initiative.', author: 'arthur schopenhauer', type: 'philosophy' },
    { text: 'you have to respect every person, no matter how miserable or ridiculous he or she may be. you should remember that in every person lives the same spirit which lives in us.', author: 'arthur schopenhauer', type: 'philosophy' },
    { text: 'everyone takes the limits of his own vision for the limits of the world.', author: 'arthur schopenhauer', type: 'philosophy' },
    { text: 'research is to see what everybody has seen and think what nobody has thought.', author: 'arthur schopenhauer', type: 'philosophy' },

    // epictetus
    { text: 'for a wise man, the wealth, the glory, and the rewards of this world are like sweets or empty shells on a road.', author: 'epictetus', type: 'philosophy' },
    { text: 'put at least half of your energy into making yourself free of empty wishes, and very soon you will see that in so doing you will receive much greater fulfillment and happiness.', author: 'epictetus', type: 'philosophy' },
    { text: 'practice yourself, for heaven’s sake, in little things; and thence proceed to greater.', author: 'epictetus', type: 'philosophy' },
    { text: 'of all existing things, some are in our power, and others are not in our power. in our power are thought, impulse, will to get and will to avoid, and, in a word, everything which is our own doing. things not in our power include the body, property, reputation, office, and, in a word, everything which is not our own doing.', author: 'epictetus', type: 'philosophy' },

    // dhammapada
    { text: 'your enemy will pay you back with rage, will make you suffer, but the biggest damage to you will be caused by the rage and hatred existing in your heart.', author: 'dhammapada', type: 'spirituality' },
    { text: 'divert your gaze from the world of lies. do not trust your feelings. only in yourself, only in your impersonal self, can you find the eternal.', author: 'dhammapada', type: 'spirituality' },

    // the talmud
    { text: 'water does not stay on a mountaintop, but flows into the valley. in the same manner, real virtue stays only with people who are humble.', author: 'the talmud', type: 'spirituality' },
    { text: 'god tests everyone, one with wealth, another with poverty. a rich man is tested in whether he would extend an arm of support to those who need it; a poor man in whether he would bear all his sufferings without discontent and with obedience.', author: 'the talmud', type: 'spirituality' },

    // thomas aquinas
    { text: 'evil is not a being, but a privation of being.', author: 'thomas aquinas', type: 'spirituality' },
    { text: 'wonder is a kind of desire for knowledge.', author: 'thomas aquinas', type: 'spirituality' },

    // rainer maria rilke
    { text: 'it is good to be solitary, for solitude is difficult; that something is difficult must be a reason the more for us to do it.', author: 'rainer m. rilke', type: 'literature' },
    { text: 'once the realization is accepted that even between the closest human beings infinite distances continue, a wonderful living side by side can grow.', author: 'rainer m. rilke', type: 'literature' },
    { text: 'perhaps all the dragons in our lives are princesses who are only waiting to see us act, just once, with beauty and courage.', author: 'rainer m. rilke', type: 'literature' },
    { text: 'be patient toward all that is unsolved in your heart and try to love the questions themselves.', author: 'rainer m. rilke', type: 'literature' },
    { text: 'let everything happen to you: beauty and terror. just keep going. no feeling is final.', author: 'rainer m. rilke', type: 'literature' },
    { text: 'love consists in this: that two solitudes protect and touch and greet each other.', author: 'rainer m. rilke', type: 'literature' },
    { text: 'for one human being to love another: that is perhaps the most difficult of all our tasks.', author: 'rainer m. rilke', type: 'literature' },
    { text: 'if your daily life seems poor, do not blame it; blame yourself.', author: 'rainer m. rilke', type: 'literature' },

    // leo tolstoy
    { text: 'your rage cannot be justified by anything. the reason for your rage is always inside you.', author: 'leo tolstoy', type: 'literature' },
    { text: 'nobody knows where the human race is going. the highest wisdom, then, is to know where you should go: toward perfection.', author: 'leo tolstoy', type: 'literature' },
    { text: 'words can unite people. therefore, try to speak very clearly, and tell only the truth.', author: 'leo tolstoy', type: 'literature' },
    { text: 'remember how many things you lost trying to satisfy your former desires. try to tame your present desires.', author: 'leo tolstoy', type: 'literature' },
    { text: 'you should respond with kindness toward evil done to you, and you will destroy in an evil person that pleasure which he derives from evil.', author: 'leo tolstoy', type: 'literature' },
    { text: 'there are two states of human existence: to live without thinking of death, and to live knowing you approach death with every hour of your life.', author: 'leo tolstoy', type: 'literature' },
    { text: 'the more you transform your life from the material to the spiritual domain, the less you become afraid of death.', author: 'leo tolstoy', type: 'literature' },
    { text: 'when two people have a dispute, both are to blame.', author: 'leo tolstoy', type: 'literature' },
    { text: 'kindness enriches our life; with kindness mysterious things become clear, difficult things become easy, and dull things become cheerful.', author: 'leo tolstoy', type: 'literature' },
    { text: 'stop blaming other people, and you will feel relief in your soul.', author: 'leo tolstoy', type: 'literature' },
    { text: 'love is real only when a person can sacrifice himself for another person.', author: 'leo tolstoy', type: 'literature' },
    { text: 'nothing can make our life, or the lives of other people, more beautiful than perpetual kindness.', author: 'leo tolstoy', type: 'literature' },
    { text: 'the history of mankind is the movement of humanity toward greater and greater unification.', author: 'leo tolstoy', type: 'literature' },
    { text: 'love is not a source, it is a consequence of our understanding the divine, spiritual beginning which exists in all of us.', author: 'leo tolstoy', type: 'literature' },
    { text: 'improve your own soul, and be confident that only in so doing can you contribute to the improvement of the larger society of which you are part.', author: 'leo tolstoy', type: 'literature' },
    { text: 'society can be improved only by self-sacrifice.', author: 'leo tolstoy', type: 'literature' },
    { text: 'faith is the understanding of the meaning of life and the acceptance of those duties and responsibilities connected to it.', author: 'leo tolstoy', type: 'literature' },
    { text: 'rage is very harmful for all people, but it is most harmful for the man who experiences it.', author: 'leo tolstoy', type: 'literature' },
    { text: 'wisdom is knowing the purpose of life, and knowing how to achieve it.', author: 'leo tolstoy', type: 'literature' },
    { text: 'a wise man loves not because he wants to profit from it but because he finds bliss in love itself.', author: 'leo tolstoy', type: 'literature' },
    { text: 'no matter how many times you aim to achieve victory over your passions, do not give up. every effort weakens the power of passion and makes it easier to gain victory over it.', author: 'leo tolstoy', type: 'literature' },

    // yamamoto tsunetomo
    { text: 'the word hagakure literally translates as hidden beneath the leaves and also fallen leaves.', author: 'yamamoto tsunetomo', type: 'strategy' },
    { text: 'to say that dying without reaching one’s aim is to die a dog’s death is the frivolous way of sophisticates.', author: 'yamamoto tsunetomo', type: 'strategy' },
    { text: 'but not having attained our aim and continuing to live is cowardice.', author: 'yamamoto tsunetomo', type: 'strategy' },
    { text: 'if one is able to live as though his body were already dead, he gains freedom in the way.', author: 'yamamoto tsunetomo', type: 'strategy' },
    { text: 'purity is something that cannot be attained except by piling effort upon effort.', author: 'yamamoto tsunetomo', type: 'strategy' },
    { text: 'he who sees from the side has eight eyes.', author: 'yamamoto tsunetomo', type: 'strategy' },
    { text: 'thought by thought we see our own mistakes.', author: 'yamamoto tsunetomo', type: 'strategy' },
    { text: 'throughout your life advance daily, becoming more skillful than yesterday, more skillful than today. this is never-ending.', author: 'yamamoto tsunetomo', type: 'strategy' },
    { text: 'the way of revenge lies in simply forcing one’s way into a place and being cut down. there is no shame in this.', author: 'yamamoto tsunetomo', type: 'strategy' },
    { text: 'above all, the way of the samurai should be in being aware that you do not know what is going to happen next.', author: 'yamamoto tsunetomo', type: 'strategy' },
    { text: 'the way of avoiding shame is different. it is simply in death.', author: 'yamamoto tsunetomo', type: 'strategy' },
    { text: 'a real man does not think of victory or defeat. he plunges recklessly towards an irrational death.', author: 'yamamoto tsunetomo', type: 'strategy' },
    { text: 'by inconsistency and frivolity we stray from the way and show ourselves to be beginners.', author: 'yamamoto tsunetomo', type: 'strategy' },
    { text: 'he was probably a man who always spoke big words but acted differently when facing the real thing.', author: 'yamamoto tsunetomo', type: 'strategy' },
    { text: 'you should never in your whole life be negligent toward someone from whom you have received a favor.', author: 'yamamoto tsunetomo', type: 'strategy' },
    { text: 'the way of the samurai is in desperateness.', author: 'yamamoto tsunetomo', type: 'strategy' },
    { text: 'common sense will not accomplish great things. simply become insane and desperate.', author: 'yamamoto tsunetomo', type: 'strategy' },
    { text: 'loyalty and devotion are of themselves within desperation.', author: 'yamamoto tsunetomo', type: 'strategy' },
    { text: 'when meeting difficult situations, one should dash forward bravely and with joy.', author: 'yamamoto tsunetomo', type: 'strategy' },
    { text: 'the more the water, the higher the boat.', author: 'yamamoto tsunetomo', type: 'strategy' },
    { text: 'there is nothing that cannot be done. if one manifests the determination, he can move heaven and earth as he pleases.', author: 'yamamoto tsunetomo', type: 'strategy' },
    { text: 'moving heaven and earth without putting forth effort is simply a matter of concentration.', author: 'yamamoto tsunetomo', type: 'strategy' },
    { text: 'living single thought by single thought.', author: 'yamamoto tsunetomo', type: 'strategy' },
    { text: 'the way of the samurai is, morning after morning, the practice of death.', author: 'yamamoto tsunetomo', type: 'strategy' },
    { text: 'at times of great trouble or disaster, one word will suffice.', author: 'yamamoto tsunetomo', type: 'strategy' },
    { text: 'one should think well and then speak.', author: 'yamamoto tsunetomo', type: 'strategy' },
    { text: 'a person rises from the humble to the higher classes because he has value.', author: 'yamamoto tsunetomo', type: 'strategy' },
    { text: 'one should be careful and not say things that are likely to cause trouble at the time.', author: 'yamamoto tsunetomo', type: 'strategy' },
    { text: 'to talk about other people’s affairs is a great mistake.', author: 'yamamoto tsunetomo', type: 'strategy' },
    { text: 'it is best to know your own ability well, to put forth effort in your endeavors, and to be discreet in speech.', author: 'yamamoto tsunetomo', type: 'strategy' },
    { text: 'it is a good viewpoint to see the world as a dream.', author: 'yamamoto tsunetomo', type: 'strategy' },
    { text: 'nothing you do will have effect if you do not use truth.', author: 'yamamoto tsunetomo', type: 'strategy' },
    { text: 'death is the only sincerity.', author: 'yamamoto tsunetomo', type: 'strategy' },
    { text: 'becoming as a dead man in one’s daily living is the following of the path of sincerity.', author: 'yamamoto tsunetomo', type: 'strategy' },
    { text: 'when a man attaches discrimination to his true mind, he becomes a coward.', author: 'yamamoto tsunetomo', type: 'strategy' },
    { text: 'meditation on inevitable death should be performed daily.', author: 'yamamoto tsunetomo', type: 'strategy' },
    { text: 'every day without fail one should consider himself as dead.', author: 'yamamoto tsunetomo', type: 'strategy' },
    { text: 'people will become your enemies if you become eminent too quickly in life.', author: 'yamamoto tsunetomo', type: 'strategy' },
    { text: 'rising slowly in the world, people will be your allies and your happiness will be assured.', author: 'yamamoto tsunetomo', type: 'strategy' },
    { text: 'one must edge forward like the inchworm, bit by bit.', author: 'yamamoto tsunetomo', type: 'strategy' },
    { text: 'the gods and buddhas, too, first started with a vow.', author: 'yamamoto tsunetomo', type: 'strategy' },

    // yagyu munenori
    { text: 'i do not know the way to defeat others, but the way to defeat myself.', author: 'yagyu munenori', type: 'strategy' },

    // t.s. eliot
    { text: 'home is where one starts from. as we grow older, the world becomes stranger, the pattern more complicated of dead and living. not the intense moment, isolated, with no before and after, but a lifetime burning in every moment. and not the lifetime of one man only, but of old stones that cannot be deciphered.', author: 't.s. eliot', type: 'literature' },

    // jorge luis borges
    { text: 'we are our memory, we are that chimerical museum of shifting shapes, that pile of broken mirrors.', author: 'jorge luis borges', type: 'literature' },

    // alan kay
    { text: 'a change in perspective is worth 80 iq points.', author: 'alan kay', type: 'technology' },
    { text: 'technology is anything that was invented after you were born.', author: 'alan kay', type: 'technology' },
    { text: 'normal is the greatest enemy with regard to creating the new.', author: 'alan kay', type: 'technology' },
    { text: 'scratch the surface in a typical boardroom and we\'re all just cavemen with briefcases, hungry for a wise person to tell us stories.', author: 'alan kay', type: 'technology' },
    { text: 'we haven\'t gotten any smarter, we\'ve just changed our representation system.', author: 'alan kay', type: 'technology' },
    { text: 'art is anything you can get away with.', author: 'alan kay', type: 'technology' },
    { text: 'the computer is the most remarkable tool we’ve ever come up with. it’s the equivalent of a bicycle for our minds.', author: 'alan kay', type: 'technology' },

    // ray kurzweil
    { text: 'the power of patterns to endure goes beyond explicitly self-replicating systems, such as organisms and self-replicating technology.', author: 'ray kurzweil', type: 'science' },
    { text: 'knowledge is precious in all its forms: music, art, science, and technology, as well as the embedded knowledge in our bodies and brains. any loss of this knowledge is tragic.', author: 'ray kurzweil', type: 'science' },
    { text: 'information lasts only so long as someone cares about it.', author: 'ray kurzweil', type: 'science' },
    { text: 'intelligence is the ability to use optimally limited resources – including time – to achieve goals.', author: 'ray kurzweil', type: 'science' },

    // niels bohr
    { text: 'we all agree that your theory is crazy. the question which divides us is whether it is crazy enough.', author: 'niels bohr', type: 'science' },
    { text: 'an expert is a man who has made all the mistakes which can be made in a very narrow field.', author: 'niels bohr', type: 'science' },
    { text: 'one must never forget that in the drama of existence we are ourselves both actors and spectators.', author: 'niels bohr', type: 'science' },

    // blaise pascal
    { text: 'belief is a wise wager; granted that faith cannot be proved, what harm will come to you if you gamble on its truth and it proves false?', author: 'blaise pascal', type: 'philosophy' },
    { text: 'one of the key questions we face is whether our lives end after death.', author: 'blaise pascal', type: 'philosophy' },

    // vitalik buterin
    { text: 'because the laws of physics are time-reversible, nothing can be invincible.', author: 'vitalik buterin', type: 'technology' },
    { text: 'how is it at all realistic that AIs can read each other\'s minds?', author: 'vitalik buterin', type: 'technology' },
    { text: 'what if part of the human condition is that we don\'t fully know what we want, and any attempt to crystallize it into one piece breaks down if you push it far enough?', author: 'vitalik buterin', type: 'technology' },
    { text: 'if one person dreams, they will not fear pain. if a hundred thousand people dream a hundred thousand dreams, pain will fear them.', author: 'vitalik buterin', type: 'technology' },

    // roger penrose
    { text: 'in my own mind, the absoluteness of mathematical truth and the platonic existence of mathematical concepts are essentially the same thing.', author: 'roger penrose', type: 'science' },
    { text: 'the mandelbrot set is not an invention of the human mind: it was a discovery.', author: 'roger penrose', type: 'science' },
    { text: 'mathematical objects have a timeless existence of their own, not dependent on human society nor on particular physical objects.', author: 'roger penrose', type: 'science' },

    // dhh
    { text: 'rust is amazing.', author: 'dhh', type: 'technology' },
    { text: 'don\'t take the black pill, don\'t be a loser.', author: 'dhh', type: 'technology' },

    // carl sagan
    { text: "i didn't make a decision to pursue astronomy. rather, it just grabbed me, and i had no thought of escaping.", author: 'carl sagan', type: 'science' },
    { text: "imagination will often carry us to worlds that never were. but without it we go nowhere.", author: 'carl sagan', type: 'science' },
    { text: 'somewhere, something incredible is waiting to be known.', author: 'carl sagan', type: 'science' },

    // hannah arendt
    { text: 'the ideal subject of totalitarian rule is not the convinced nazi or the convinced communist, but people for whom the distinction between fact and fiction and the distinction between true and false no longer exist.', author: 'hannah arendt', type: 'politics' },
    { text: 'lies are often much more plausible, more appealing to reason, than reality, since the liar has the great advantage of knowing beforehand what the audience wishes or expects to hear.', author: 'hannah arendt', type: 'politics' },
    { text: 'only the good has depth and can be radical.', author: 'hannah arendt', type: 'politics' },
    { text: 'evil comes from a failure to think.', author: 'hannah arendt', type: 'politics' },
    { text: 'there is a strange interdependence between thoughtlessness and evil.', author: 'hannah arendt', type: 'politics' },

    // ayn rand
    { text: 'the despoiling of reason has been the motive of every anti-reason creed on earth.', author: 'ayn rand', type: 'philosophy' },
    { text: 'one must never attempt to fake reality in any manner.', author: 'ayn rand', type: 'philosophy' },
    { text: 'honesty is the recognition of the fact that the unreal is unreal and can have no value.', author: 'ayn rand', type: 'philosophy' },
    { text: 'honesty is not a social duty, not a sacrifice for the sake of others, but the most profoundly selfish virtue man can practice.', author: 'ayn rand', type: 'philosophy' },
    { text: 'the honest person does not pretend that things are other than they are, either to others or to himself.', author: 'ayn rand', type: 'philosophy' },
    { text: 'honesty is the recognition of the fact that you cannot fake existence.', author: 'ayn rand', type: 'philosophy' },
    { text: 'intellectual honesty consists in taking ideas seriously.', author: 'ayn rand', type: 'philosophy' },
    { text: 'knowing what one does know, constantly expanding one’s knowledge, and never evading or failing to correct a contradiction.', author: 'ayn rand', type: 'philosophy' },
    { text: 'the mark of an honest man is that he means what he says and knows what he means.', author: 'ayn rand', type: 'philosophy' },
    { text: 'achievement of your happiness is the only moral purpose of your life, and that happiness — not pain or mindless self-indulgence — is the proof and the result of your loyalty to your values.', author: 'ayn rand', type: 'philosophy' },
    { text: 'a rational man never distorts or falsifies the facts of reality.', author: 'ayn rand', type: 'philosophy' },
    { text: 'my philosophy, in essence, is the concept of man as a heroic being, with his own happiness as the moral purpose of his life, with productive achievement as his noblest activity, and reason as his only absolute.', author: 'ayn rand', type: 'philosophy' },
    { text: 'the purpose of morality is to teach you, not to suffer and die, but to enjoy yourself and live.', author: 'ayn rand', type: 'philosophy' },
    { text: 'a creative man is motivated by the desire to achieve, not by the desire to beat others.', author: 'ayn rand', type: 'philosophy' },
    { text: 'the ladder of success is best climbed by stepping on the rungs of opportunity.', author: 'ayn rand', type: 'philosophy' },
    { text: 'a man’s sexual choice is the result and sum of his fundamental convictions.', author: 'ayn rand', type: 'philosophy' },
    { text: 'the man who does not know what he wants to be cannot know what he wants.', author: 'ayn rand', type: 'philosophy' },
    { text: 'the man who lets a leader prescribe his course is a wreck being towed to the scrap heap.', author: 'ayn rand', type: 'philosophy' },
    { text: 'the question is not who is going to let me; the question is who is going to stop me.', author: 'ayn rand', type: 'philosophy' },
    { text: 'force and mind are opposites; morality ends where a gun begins.', author: 'ayn rand', type: 'philosophy' },
    { text: 'the truth is not for all men, but only for those who seek it.', author: 'ayn rand', type: 'philosophy' },
    { text: 'do not let your fire go out, spark by irreplaceable spark, in the hopeless swamps of the not-quite, the not-yet, and the not-at-all.', author: 'ayn rand', type: 'philosophy' },
    { text: 'run for your life from any man who tells you that money is evil.', author: 'ayn rand', type: 'philosophy' },
    { text: 'wealth is the product of man’s capacity to think.', author: 'ayn rand', type: 'philosophy' },
    { text: 'every man builds his world in his own image. he has the power to choose, but no power to escape the necessity of choice.', author: 'ayn rand', type: 'philosophy' },
    { text: 'the man who does not value himself, cannot value anything or anyone.', author: 'ayn rand', type: 'philosophy' },
    { text: 'the hardest thing to explain is the glaringly evident which everybody has decided not to see.', author: 'ayn rand', type: 'philosophy' },
    { text: 'there is no substitute for reality.', author: 'ayn rand', type: 'philosophy' },
    { text: 'you can avoid reality, but you cannot avoid the consequences of avoiding reality.', author: 'ayn rand', type: 'philosophy' },
    { text: 'check your premises.', author: 'ayn rand', type: 'philosophy' },

    // steve jobs
    { text: 'the only way to do great work is to love what you do.', author: 'steve jobs', type: 'technology' },

    // paul graham
    { text: 'a formidable person is one who seems like they’ll get what they want, regardless of whatever obstacles are in the way.', author: 'paul graham', type: 'technology' },
    { text: 'the brand must not break character.', author: 'paul graham', type: 'technology' },
    { text: "in fact there's a single principle that will both save you from working on things like brand, and also automatically find golden ages for you. follow the problems.", author: 'paul graham', type: 'technology' },
    { text: "brand is what's left when the substantive differences between products disappear.", author: 'paul graham', type: 'technology' },
    { text: "good design, like math or science, seeks the right answer, and right answers tend to converge.", author: 'paul graham', type: 'technology' },
    { text: "branding is centrifugal; design is centripetal.", author: 'paul graham', type: 'technology' },
    { text: 'but if the optimal route looks too quiet, the solution is not to avoid it. the solution is to stand firm, knowing that you’re doing the right thing, and eventually the results will speak for themselves.', author: 'paul graham', type: 'technology' },

    // psalms
    { text: 'he makes me lie down in green pastures. he leads me beside still waters.', author: 'psalm 23', type: 'spirituality' },
    { text: 'even though i walk through the valley of the shadow of death, i will fear no evil, for you are with me.', author: 'psalm 23', type: 'spirituality' },
    { text: 'the lord is my light and my salvation; whom shall i fear?', author: 'psalm 27', type: 'spirituality' },
    { text: 'wait for the lord; be strong, and let your heart take courage.', author: 'psalm 27', type: 'spirituality' },
    { text: 'be still, and know that i am god.', author: 'psalm 46', type: 'spirituality' },
    { text: 'create in me a clean heart, o god, and renew a right spirit within me.', author: 'psalm 51', type: 'spirituality' },
    { text: 'cast your burden on the lord, and he will sustain you.', author: 'psalm 55', type: 'spirituality' },
    { text: 'this is the day that the lord has made; let us rejoice and be glad in it.', author: 'psalm 118', type: 'spirituality' },
    { text: 'i lift my eyes to the hills. from where does my help come? my help comes from the lord.', author: 'psalm 121', type: 'spirituality' },
    { text: 'the lord will keep your going out and your coming in from this time forth and forevermore.', author: 'psalm 121', type: 'spirituality' },
    { text: 'search me, o god, and know my heart; try me and know my thoughts.', author: 'psalm 139', type: 'spirituality' },
    { text: 'i said, i will take heed to my ways, that i sin not with my tongue.', author: 'psalm 39', type: 'spirituality' },

    // allen iverson
    { text: 'i had to use the jail situation as something positive. someone sees weakness in you, they\'ll exploit it. i never showed any weakness, i just kept going strong until i came out.', author: 'allen iverson', type: 'strategy' },

    // albert einstein
    { text: 'in the middle of every difficulty lies opportunity.', author: 'albert einstein', type: 'science' },

    // emerson m. pugh
    { text: 'if our brains were simple, we would be too simple to understand them.', author: 'emerson m. pugh', type: 'science' },

    // groucho marx
    { text: 'outside of a dog, a book is man\'s best friend, inside of a dog, it\'s too dark to read.', author: 'groucho marx', type: 'literature' },

    // alexander hamilton
    { text: 'the first duty of society is justice.', author: 'alexander hamilton', type: 'politics' },
    { text: 'the vigor of government is essential to the security of liberty.', author: 'alexander hamilton', type: 'politics' },
    
    // kurt gödel
    { text: 'either mathematics is too big for the human mind, or the human mind is more than a machine.', author: 'kurt gödel', type: 'science' },
    { text: 'the more i think about language, the more it amazes me that people ever understand each other at all.', author: 'kurt gödel', type: 'science' },
    { text: 'but every error is due to extraneous factors; reason itself does not err.', author: 'kurt gödel', type: 'science' },
    { text: 'all generalizations, with the possible exception of this one, are false.', author: 'kurt gödel', type: 'science' },
    { text: 'the meaning of the world is the separation of wish and fact.', author: 'kurt gödel', type: 'science' },
    { text: 'i am convinced of the afterlife, independent of theology.', author: 'kurt gödel', type: 'science' },
    { text: 'i don\'t believe in empirical science. i only believe in a priori truth.', author: 'kurt gödel', type: 'science' },

    // thomas jefferson
    { text: 'honesty is the first chapter in the book of wisdom.', author: 'thomas jefferson', type: 'politics' },
    { text: 'pride costs more than all that is necessary for food, drink, shelter, or dress.', author: 'thomas jefferson', type: 'politics' },
    { text: 'i like the dreams of the future better than the history of the past.', author: 'thomas jefferson', type: 'politics' },
    { text: 'the most valuable of all talents is that of never using two words when one will do.', author: 'thomas jefferson', type: 'politics' },
    { text: 'i cannot live without books', author: 'thomas jefferson', type: 'politics' },
    { text: 'whenever you do a thing, act as if the world were watching.', author: 'thomas jefferson', type: 'politics' },

    // theodore roosevelt
    { text: 'believe you can and you\'re halfway there.', author: 'theodore roosevelt', type: 'politics' },
    { text: 'do what you can, with what you have, where you are.', author: 'theodore roosevelt', type: 'politics' },

    // benjamin franklin
    { text: 'well done is better than well said.', author: 'benjamin franklin', type: 'politics' },
    { text: 'early to bed and early to rise makes a man healthy, wealthy and wise.', author: 'benjamin franklin', type: 'politics' },
    { text: 'energy and persistence conquer all things.', author: 'benjamin franklin', type: 'politics' },
    { text: 'diligence is the mother of good luck.', author: 'benjamin franklin', type: 'politics' },
    { text: 'by failing to prepare, you are preparing to fail.', author: 'benjamin franklin', type: 'politics' },
    { text: 'guests, like fish, begin to smell after three days.', author: 'benjamin franklin', type: 'politics' },

    // winston churchill
    { text: 'short words are best and the old words when short are best of all.', author: 'winston churchill', type: 'politics' },
    { text: 'the empires of the future are the empires of the mind.', author: 'winston churchill', type: 'politics' },
    { text: 'it is a riddle wrapped in a mystery inside an enigma; but perhaps there is a key.', author: 'winston churchill', type: 'politics' },

    // napoleon
    { text: 'when the enemy is making a false movement we must take good care not to interrupt him.', author: 'napoleon', type: 'politics' },

    // toni morrison
    { text: 'the function of freedom is to free someone else.', author: 'toni morrison', type: 'literature' },

    // heraclitus
    { text: 'one cannot step twice in the same river.', author: 'heraclitus', type: 'philosophy' },

    // henry david thoreau
    { text: 'the price of anything is the amount of life you exchange for it.', author: 'henry david thoreau', type: 'literature' },

    // thomas carlyle
    { text: 'silence is deep as eternity, speech is shallow as time.', author: 'thomas carlyle', type: 'philosophy' },
    { text: 'do not be embarrassed by your mistakes. nothing can teach us better than our understanding of them. this is one of the best ways of self-education.', author: 'thomas carlyle', type: 'philosophy' },

    // jonathan swift
    { text: 'nothing is great and little otherwise than by comparison.', author: 'jonathan swift', type: 'literature' },

    // sydney j. harris
    { text: 'the real danger is not that computers will begin to think like men, but that men will begin to think like computers.', author: 'sydney j. harris', type: 'technology' },

    // lancelot hogben
    { text: 'the human race took centuries or millennia to see through the mist of difficulties and paradoxes which instructors now invite us to solve in a few minutes.', author: 'lancelot hogben', type: 'science' },

    // chinese proverb
    { text: 'kind people help each other even without noticing that they are doing so, and evil people act against each other on purpose.', author: 'chinese proverb', type: 'philosophy' },

    // persian wisdom
    { text: 'a gunshot wound may be cured, but the wound made by a tongue never heals.', author: 'persian wisdom', type: 'philosophy' },
    { text: 'do not regret the past. what is the use of regrets? the lie says that you should regret. the truth says you should be filled with love.', author: 'persian wisdom', type: 'philosophy' },

    // william ellery channing
    { text: 'i think that the major obligation of parents and educators is to give children an understanding of the divine beginning that exists within them.', author: 'william ellery channing', type: 'spirituality' },

    // 1 john, chapter 4
    { text: 'god is love. and he who lives in love, lives in god, and god lives in him. if we love one another, god lives in us.', author: '1 john, chapter 4', type: 'spirituality' },

    // gotthold ephraim lessing
    { text: 'the merit of a man is not in the knowledge he possesses, but in the effort he made to achieve it.', author: 'gotthold ephraim lessing', type: 'philosophy' },

    // friedrich von schiller
    { text: 'if you want to study yourself — look into the hearts of other people. if you want to study other people — look into your own heart.', author: 'friedrich von schiller', type: 'literature' },

    // manu
    { text: 'your soul is both your judge and your place of sanctuary. your own soul is your highest judge.', author: 'manu', type: 'spirituality' },

    // john ruskin
    { text: 'the will of god for us is to live in happiness and to take an interest in the lives of others.', author: 'john ruskin', type: 'spirituality' },

    // henri amiel
    { text: 'be as you are, as you have to be, and the rest is god\'s business.', author: 'henri amiel', type: 'philosophy' },

    // erasmus
    { text: 'if only god is among us, and eternity exists, then everything is different.', author: 'erasmus', type: 'spirituality' },

    // chinese wisdom
    { text: 'intellect can be enlightened only in a kind person. a person can be kind only when he has an enlightened intellect.', author: 'chinese wisdom', type: 'philosophy' },

    // jean d'alembert
    { text: 'simplicity is the consequence of refined emotions.', author: 'jean d\'alembert', type: 'philosophy' },

    // alexandr wang
    { text: 'i have never seen ordinary effort lead to extraordinary results.', author: 'alexandr wang', type: 'technology' },

    // n. p. calderwood
    { text: 'most interesting phenomena have multiple causes.', author: 'n. p. calderwood', type: 'science' },

    // bob klein
    { text: "the best way to do something 'lean' is to gather a tight group of people, give them very little money, and very little time.", author: 'bob klein', type: 'technology' },

    // charlie munger
    { text: 'i think a life properly lived is just learn, learn, learn all the time.', author: 'charlie munger', type: 'technology' },

    // bret weinstein
    { text: 'the population is made up of 4 types of people: a small number hunt witches. a large number go along with the hunt. a larger number are silent. a tiny number oppose it. the final group — as if by magic — become witches.', author: 'bret weinstein', type: 'politics' },

    // teller
    { text: 'sometimes, magic is just someone spending more time on something than anyone else might reasonably expect.', author: 'teller', type: 'literature' },

    // horace walpole
    { text: 'i never understand anything until i have written about it.', author: 'horace walpole', type: 'literature' },

    // freddy vega
    { text: 'crime does not pay as much as code.', author: 'freddy vega', type: 'technology' },

    // paul kedrosky
    { text: 'the amount of energy necessary to refute bullshit is an order of magnitude bigger than to produce it.', author: 'paul kedrosky', type: 'technology' },

    // tara ploughman
    { text: 'the less confident you are, the more serious you have to act.', author: 'tara ploughman', type: 'psychology' },

    // carl winfeld
    { text: 'we\'re even wrong about which mistakes we\'re making.', author: 'carl winfeld', type: 'science' },

    // havelock ellis
    { text: 'dreams are real while they last; can we say more of life?', author: 'havelock ellis', type: 'literature' },

    // tom morris
    { text: 'the meaning of life is creative love.', author: 'tom morris', type: 'philosophy' },

    // boethius
    { text: 'for evil is nothing, since it is not.', author: 'boethius', type: 'philosophy' },

    // g.k. chesterton
    { text: 'evil is always absurd.', author: 'g.k. chesterton', type: 'literature' },

    // terry pratchett
    { text: 'evil is not the opposite of good, but the absence of it, and it makes no more sense than dark without light or a hole without the doughnut.', author: 'terry pratchett', type: 'literature' },

    // c.s. lewis
    { text: 'to do evil is to act against the order of things, to choose a smaller good at the expense of a greater, which is the very definition of unreason.', author: 'c.s. lewis', type: 'spirituality' },

    // reinhold niebuhr
    { text: 'evil brings with it its own destruction. it is an absurdity that consumes itself.', author: 'reinhold niebuhr', type: 'spirituality' },

    // h.r. mackintosh
    { text: 'evil is a surd.', author: 'h.r. mackintosh', type: 'spirituality' },

    // margaret atwood
    { text: 'stupidity is the same as evil if you judge by the results.', author: 'margaret atwood', type: 'literature' },

    // taroverse
    { text: 'looking for my next twin flame; having only one is delusional.', author: 'taroverse', type: 'spirituality' },

    // dagny taggart
    { text: 'john galt, you are my forever.', author: 'dagny taggart', type: 'philosophy' },

    // alan turing
    { text: 'we can see only a short distance ahead, but we can see that much remains to be done.', author: 'alan turing', type: 'science' },

    // alan watts
    { text: 'the ego is nothing other than the focus of conscious attention.', author: 'alan watts', type: 'philosophy' },

    // albert camus
    { text: 'in the midst of winter, i found there was, within me, an invincible summer.', author: 'albert camus', type: 'philosophy' },
    { text: 'man is the only creature who refuses to be what he is.', author: 'albert camus', type: 'philosophy' },

    // bruce lee
    { text: 'the successful warrior is the average man, with laser-like focus.', author: 'bruce lee', type: 'strategy' },

    // donald e. knuth
    { text: 'the process of preparing programs for a digital computer is especially attractive, not only because it can be economically and scientifically rewarding, but also because it can be an aesthetic experience much like composing poetry or music.', author: 'donald e. knuth', type: 'technology' },

    // henri bergson
    { text: 'for a conscious being, to exist is to change, to change is to mature, to mature is to go on creating oneself endlessly.', author: 'henri bergson', type: 'philosophy' },

    // henry ford
    { text: 'whether you believe you can, or you believe you can’t, you’re right.', author: 'henry ford', type: 'technology' },

    // isaiah
    { text: 'they that weave networks shall be confounded.', author: 'isaiah', type: 'spirituality' },

    // john von neumann
    { text: 'any one who considers arithmetical methods of producing random digits is, of course, in a state of sin.', author: 'john von neumann', type: 'science' },

    // robert herrick
    { text: 'attempt the end, and never stand to doubt; nothing’s so hard, but search will find it out.', author: 'robert herrick', type: 'literature' },

    // stephen king
    { text: 'hope is a good thing, maybe the best of things, and no good thing ever dies.', author: 'stephen king', type: 'literature' },

    // ursula k. le guin
    { text: 'fantasy is escapist, and that is its glory.', author: 'ursula k. le guin', type: 'literature' },

    // w. s. jevons
    { text: 'the study both of formal logic and of the theory of probabilities has led me to adopt the opinion that there is no such thing as a distinct method of induction as contrasted with deduction, but that induction is simply an inverse employment of deduction.', author: 'w. s. jevons', type: 'science' },

    // william shakespeare
    { text: 'the rest is silence.', author: 'william shakespeare', type: 'literature' },
    { text: 'what is past is prologue.', author: 'william shakespeare', type: 'literature' },

    // boundaries
    { text: 'daring to set boundaries is about having the courage to love ourselves, even when we risk disappointing others.', author: 'brené brown', type: 'psychology' },
    { text: 'boundaries are the distance at which i can love you and me simultaneously.', author: 'prentis hemphill', type: 'psychology' },
    { text: 'clear is kind. unclear is unkind.', author: 'brené brown', type: 'psychology' },
    { text: 'your personal boundaries protect the inner core of your identity and your right to choices.', author: 'gerard manley hopkins', type: 'literature' },
    { text: "when you say 'yes' to others, make sure you are not saying 'no' to yourself.", author: 'paulo coelho', type: 'spirituality' },
    { text: "'no' is a complete sentence.", author: 'anne lamott', type: 'literature' },
    { text: 'love yourself enough to set boundaries. your time and energy are precious. you get to choose how you use it.', author: 'anna taylor', type: 'psychology' },
    { text: 'you get what you tolerate.', author: 'henry cloud', type: 'psychology' },
    { text: "setting boundaries is a way of caring for myself. it doesn't make me mean, selfish, or uncaring just because i don't do things your way.", author: 'christine morgan', type: 'psychology' },
    { text: 'boundaries define us.', author: 'henry cloud', type: 'psychology' },
    { text: 'boundaries teach others how to exist in a relationship with you.', author: 'nedra glover tawwab', type: 'psychology' },
    { text: 'unhealthy friendships happen as a result of unhealthy boundaries.', author: 'nedra glover tawwab', type: 'psychology' },
    { text: 'each time you set a healthy boundary, you say \'yes\' to more freedom.', author: 'nancy levin', type: 'psychology' },
    { text: 'you best teach others about healthy boundaries by enforcing yours.', author: 'bryant mcgill', type: 'psychology' },
    { text: 'good fences make good neighbors.', author: 'robert frost', type: 'literature' },
    { text: 'families living in dysfunction seldom have healthy boundaries.', author: 'david w. earle', type: 'psychology' },

    //////////////////////////
    // marina von steinkirch
    //////////////////////////
    { text: 'impossible is a state of mind.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'you are supposed to be free.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'the difference between the successful and the rest isn\'t just talent — it\'s the ability to sacrifice the moment, plan for what\'s coming, and imagine what hasn\'t happened yet.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'a man who won\'t defend his woman\'s honor is truly lacking in character.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'never underestimate (or mess with) someone who has lost everything and has nothing else to lose.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'whatever i do now is going to be my best work ever. and whoever i make my family now will be the most loved people ever.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'i\'ve spent my entire life building myself into the best mother i could be.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'i\'ve spent my entire life building myself into the best wife i could be.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'soon i will be sitting in my nice chair, in my nice house, with a nice cup of tea, looking at everything i have and how i overcame so much. and i will feel this immense happiness inside my veins — something so strong and so intense. total. complete. bliss.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'being a winner means mastering the art of not taking rejection personally. even better: actively seek it. try everything, reach out to everyone. you\'ll get a flood of NOs and silence. but eventually, a signal breaks through — and when it does, it feels incredible.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'being misunderstood is underrated — it\'s a signal that you\'re not following the herd. embrace that feeling, tune out the noise of criticism, and keep trusting your intuition to take you where you need to go.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'there is nothing sadder than someone who chooses fame over building a family, and online influence over true love. life is so short, and illusions are so dangerous.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'your energy is a sacred currency. spend it wisely.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'rock bottom has a way of clarifying ambition. when you must rebuild from nothing, settling feels as hard as going further than you\'ve ever gone — so you go further than you\'ve ever gone. further than you ever thought possible. further than anyone expected.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'sometimes you need to induce and force complete and total failure of a certain way or approach; that\'s how you can remove it completely from your system and move on to what\'s really next.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'if your life is not the way you want, this is ultimately your fault; you failed to cut the problem from the root. find the problem. cut it from the root.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'you should be in the business of raising morale to the skies.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'once you have found who you are, make a list of the non-negotiables; make it tight and clear; say no to everything else, ad infinitum.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'until you are ready to jump into the unknown abyss, you are not ready to go.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'why would you have to fight for freedom if there wasn\'t a contending force?', author: 'marina von steinkirch', type: 'friends' },
    { text: 'when you create a cathartic artwork, you lose a piece of yourself that can never be replaced; and once you complete the work, you will never want to look at it again.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'time is your ultimate ally; it always heals wounds and always reveals the truth.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'remember when we used to assume good intentions and live according to that kind of nash equilibrium?', author: 'marina von steinkirch', type: 'friends' },
    { text: 'wisdom in its purest form is realizing that you don\'t need to react to 99% of the things that are happening around you.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'evil is just an annoying clown — master shielding, and remember: clowns are clueless about shields and boundaries.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'i spent my life questioning whether G\'d was real, and i only found the undeniable answer when i personally met evil.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'in war, when every other weapon has already been tried, the final battle is forgiveness.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'the role of the storyteller is to create the universe; the role of the audience is to comprehend it.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'life has both very dark days and very sunny days; it\'s part of being human. when it\'s dark, you must remember it gets better and shift your mindset toward this truth.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'nothing can be more effective for creating a peaceful life than a great morning routine.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'there is an irrefutable beauty in making a point through reductio ad absurdum.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'never underestimate the damage or delay a negative person can cause in your life. choose wisely who you listen to.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'stay confident about what you are building, even without knowing how fast you will succeed.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'there is something very calming and satisfying about routines and protocols.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'the more i grasp reality, the more i see the symmetrical law by which everything needs its dual; every idea needs its antithesis, its resistance.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'everyone has a story, with a thousand reasons to be broken or a thousand reasons to be whole. one\'s character comes from that choice — because it is a choice.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'being invincible means you will figure out how to get what you want, and you won\'t stop until you get it.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'i will never forget the day god became the girardian scapegoat, and died again by the undeniable logic of occam\'s razor.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'it cannot be labeled a "lie" if you are in the dark, being abused for years, fighting to recover your freedom, surviving through logical induction and miracles, while absolutely no one has the courage to help you or tell you what’s going on.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'when you die, if you still stay around, your only role while in here is to protect the land.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'no matter what you are going through at this moment, you are beautiful, your mind is free, and it will get better.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'never underestimate the damage that a grifter can do to your state of mind, progress, and flow. it’s your responsibility to cut emotional ties with anyone who is sabotaging your well-being.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'there is always a new day tomorrow, ready to be awesome and all yours. go to bed early.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'once, i had the best day of the year right after one of the worst days of my life. never underestimate the power of changing the tide, setting a strong boundary, and leaving behind what is hurting and imprisoning you.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'when trying to understand a collective system, ask what is scarce, what is abundant, and how those variables will always shape incentives and behavior.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'if you want to keep your sanity in this world, you have to accept that there will be people who will never understand you, no matter how hard you try. the sane choice is to remove them from your thoughts, your decisions, and your life.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'true love is easy, honest, trusting, reliable, stable, and safe. period.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'when i think about my slavery and ask, why me?, i try to step outside myself and imagine how others felt following my story. i realize they might have felt exactly the same excruciating pain and revulsion — and we are all healing together.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'learn to harness your primary font of energy from love — the real carnot engine. everything will be colorful, musical, tasteful, and magical, every single instant, infinitely.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'integrity and maturity mean you don’t humiliate others to feel superior, and you recognize your mistakes and take responsibility for fixing them. simple like the sun shining every morning.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'we don’t create rules and laws to avoid pain and suffering; we create rules and laws to become our best selves after experiencing pain and suffering.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'if you want to be a successful builder, i have two pieces of advice: work as hard as you can to master your craft, and stay absolutely away from drama.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'after years of completely disintegrating the self, i finally realize that every single soul around me is a beautiful, but scary, child.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'does evil exist because of free will, or does free will exist because of evil? — assuming they are both real, of course.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'the hardest downside of reading minds is learning about an unexpected betrayal. that’s probably why you gotta have a very strong, ego-dead self to deal with this brave new world skill.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'if i have to make the choice, i will choose a thousand times over to be the one who gives rather than the one who takes.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'never underestimate the damage that envy and ignorance can inflict on an unguarded life. guard your diamonds by keeping distance from those who let both guide their lives.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'you know you have reached a certain completeness as a human when you realize there will be only one person beside you until your last day — even if you have not met that person yet.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'there is nothing more sublime and gratifying than having the privilege of devoting yourself to your craft every day with a childlike sense of wonder.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'rose-colored pareto rule: if 80% of your life was free, healthy, and loved, you’re very lucky — and whatever you’re going through now, you’ll overcome. if not, the odds are on your side, and you’ll have an amazing future ahead if you set your mind right.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'when you trap a very creative and intelligent person inside a box, their mind takes the shape of an octopus.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'energy matches energy — after all the trials, all the choices, and all the searching, the people you end up with are an inexorable reflection of who you truly are.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'the people who sacrifice integrity, growth, and honesty for attention should be the first to leave your life. the longer they remain in your field, the more damage they will cause — and they feed on it.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'every day better; every day smarter; every day stronger; every day closer.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'you must learn how to control your mind. if you wake from a bad dream, you need to take control of your thoughts and teach your brain to release the neurosis by replacing it with something you can feel grateful for that is related to it.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'the only reason i am still alive and pushing myself every day to become better is because of — and for — the good people in my life.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'evil is a clown.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'being a slave taught me that there is a threshold of pain and abuse beyond which you become desensitized, and your oppressor no longer has power over you.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'the true source of evil always reveals itself.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'do not let them forget your magic; do not let them forget your worth; do not let them forget who you are.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'let the tongues talk; the circles will always be there. do not change your course, and do not let them affect you. live your life with integrity, and the power they have over you will always be temporary and limited.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'there will be a moment when you will have to make a choice regarding standing up for what\'s right; this choice cannot be postponed for too long.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'every single time you attacked someone weaker than you, you brought a little piece of injustice and evil to the scales of the world.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'mortality is the ultimate and greatest source of redemption.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'the most beautiful thing about good is that it\'s a permanent force; the most reassuring thing about evil is that it\'s always revealed and defeated, even if it takes time.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'never underestimate the power of a healthy boundary against envy.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'privacy is the single most important aspect of being human; no one should have the right to invade your thoughts or steal your agency.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'forgive, even if your enemy hasn’t learned to do so yet. let him take his time while you stay away and live your best life.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'remember that you are an unlimited source of love and light; this is your source of flourishing and the one power that evil can never take from you.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'anytime you partake in bullying, you are holding hands with evil.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'better to be the oppressed than the oppressor; better to be on the right side of the scales than to be the one bringing hell to earth.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'in a world where ignorance reigns, it’s much harder to be on the side of those who are trying to tip the scales toward good.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'i will never forget the day when my mind was free; the day when all i felt for my oppressor was pity; the day i learned that their tactics had zero effect on me. that day, i knew i was no longer their victim.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'every human being has the right to redemption; every human being has the right to move forward with their lives and flourish. anyone who denies these rights is part of the forces of evil.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'be sorry for anyone who attacks you from a position of power; they don’t know any better. this is the most obvious sign of inner weakness.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'when i was imprisoned and realized i was not going to be set free, i made use of the only power nobody could ever take from me: my will. i chose to move on with my life and live according to what remained of my agency.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'you might have taken my dignity. you might have taken my voice, my wealth, my past, my privacy. but you will never take my mind, my dreams, or my hope.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'today is a great day to believe in your dreams.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'you have the advantage of time and energy over anyone older than you who is oppressing or bullying you. focus on your goals, keep progressing, you will prove your worth — and, in the end, you will have the last laugh.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'there is something very powerful, soft, and safe about a mature love — one that is not built on dopamine, risk, or drama.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'it\'s your job to live your life. it\'s your job to let others live their lives without your judgment. and it\'s your job to own the choices you make in the game of choices — and do it as gracefully and gratefully as you can.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'the better, kinder, fairer you become — the closer you get to becoming the ideal human by every measure — the more there will be forces trying to steal your light. every day, repeat: "i’m unkillable; i’m not going anywhere but to the top."', author: 'marina von steinkirch', type: 'friends' },
    { text: 'on those tough nights, congratulate yourself for simply being alive, and trust that tomorrow, the sun will rise again.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'how weird it would be if there were a very interesting woman who was unknowingly being watched, and as she lived her life, trying to seek help for the strange consequences of such an abnormal situation, her watchers continuously thought she was communicating with them.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'an honorable man, when his romantic advances are rejected, should still wish the woman he loved happiness. that is the honorable way to live. he should never try to win her by force, demean her, or make her feel inferior or insane. that would rather be called cruelty.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'there will always be people trying to grift your life — forget their existence, protect your peace, and keep working, focusing, dreaming, and shining.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'if you’re lucky enough in life, there will come a moment when you finally understand what romantic love truly feels like.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'my past is my strength, and my future is mine — mine alone.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'when you find yourself under an unknown attack, slightly remove yourself from the situation and observe who celebrates it. then return to your place stronger, smarter, and unbothered by the noise.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'my life became so much more interesting when i started looking at npcs as either little cute angels or little cute demons.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'you can break any rule you want if you’re not charging for it. this is the ultimate definition of freedom of speech. that’s what the npcs don’t get.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'the most important values to live by: integrity, honesty, fairness, focus, and patience.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'you won’t ever be able to teach or show the truth to people who are highly ego-dominated. it\'s not your job. the only way for them to understand is to let them figure it out by themselves. it’s about removing yourself completely from their neurosis.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'it’s impossible to convey all the pain of being unknowingly impersonated for years, of witnessing people treat you as something you are not, and of having your dreams, agency, and dignity taken from you. the daily fight is deciding how much i will allow this monstrosity to have a central role in my life.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'forgiveness is the highest form of courage.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'i hear the birds singing, and i feel calm. the little beauties in the world are there to remind you of the sublime — to pause, to breathe, and to notice the wonder around you. remember that there is always a way to make your dreams come true.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'the opinionated will inherit the world.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'love always comes first; everything else is plastic, inorganic, changeable, replaceable, and ephemeral.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'the best thing about getting older is that you don\'t have to put up with nonsense anymore, you can simply state what is important for the life you want to live ahead and ignore the noise, the superficial interactions, the drama, and the endless distractions.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'mature men who know who they are and have their lives together are ridiculously hot on an incommensurable scale.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'kindness is wisdom.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'i cannot wait to live every next day of the rest of the life i still have in this world.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'it took me a while to realize this fundamental truth about life, and that\'s why i\'m sharing it: there is zero point in getting involved with a man who is not evidently husband and father material. and the damage they might do to you can last for years.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'i guess, in the face of a deadlock, all one can do is have a big ol’ laugh.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'there are two types of people in the world: those who do the hard work, and those who mock, ridicule, gossip, and get in the way of those who do the hard work.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'the world might be insane, but my own world is not. that\'s why strong boundaries are so important.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'unless you are a psychopath, you have kindness, compassion, and sweetness inside yourself. this is your most beautiful side. don\'t let the unavoidable scars from life make you forget that.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'choosing kindness, integrity, and honest work is an active choice. it takes energy at first, but over time it has the potential to become the default habit.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'everybody might deny it, but everybody is searching to be seen and to be truly loved.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'i never really thought about fame. it was never a goal or even a remote interest of mine. then it inevitably happened because all i do in life is work. i realized that once someone knows you, they will never unknow you. and i still have no idea how to deal with the process at scale.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'a respectful and truthful friendship is as honorable as the lifelong love held by two soulmates.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'there is still time for us all to work together for a future we never imagined before, and as good as any dream we had when we were young.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'all the journeys in my life sum up in a state of mind where i cannot distinguish the world as a separate place anymore. anywhere and everywhere is home. anyone and everyone is a beautiful human.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'we are not done until every single human in the world has access to food, home, privacy, and the liberty to chase any dream they want.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'the truth and justice are final.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'no feeling feels more free than that moment when you finally say "it\'s not my problem".', author: 'marina von steinkirch', type: 'friends' },
    { text: 'love feels really good.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'it’s time to stop treating people like spoiled kids. there are very clear and explicit rules that govern adulthood, maturity, and integrity. we need to hold everyone to them, just as we would our own children.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'not until there is no longer this heartbroken disconnection between the divine feminine and the divine masculine will the world be at peace.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'one measure of intelligence is the capacity to change and improve one’s ideas and ways after a learning experience. those who temporarily show progress but then return to their old behavior are simply demonstrating that they are unintelligent.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'some days you just hold tight until tomorrow.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'one measure of progress on your journey is realizing that, one day, you will simply stop taking other people’s advice without first questioning whether their life goals are congruent with yours.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'it\'s wonderful, now let\'s put a beautiful box on it.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'i\'ve gone viral so many times that now i\'m starting to think i must be the virus.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'stay absolutely away from anyone whose main business model is craving attention.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'stay absolutely away from anyone who has an evident inferiority complex.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'we will never run out of tomorrows.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'the future is about friendships.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'if you know me online but have never talked to me in person, it should be pretty evident that neither of us has absolutely any idea who the other one truly is.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'until you talk to me in person, you have no idea who i really am.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'i do science and i build things, nothing more and nothing less; therefore, politics is not my expertise, interest, or problem; therefore, it’s not my job to take a public stance on it.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'a soulmate is that one person you end up calling the love of your life.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'creativity and kindness are the only two edges that matter in the superintelligent future. cynicism and attacking an underdog from a position of power are not really fashionable anymore.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'evil might be simply the compounded accumulation of pain, suffering, and injustice in the world. we stop evil by breaking the cycle.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'the most important rule is: no matter what, do not break the flow.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'the time you need to heal is the time you need to heal.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'i am yet to find a greater pleasure than the pleasure of creating and bringing something new into the world.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'that amusing moment when the bug is rebranded as a feature.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'minimalist life; intentional choices; peaceful state of mind.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'every day, when you wake up, remember everything you love about yourself, all the blessings you have in your life, all the beautiful things you still need to create, and all the wonderful moments still waiting to be lived in the fleeting existence that is yours.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'the most underrated skill you cultivate as you grow older is patience.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'if i had to describe myself in one sentence: i come from the future.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'i have a binary rule for publishing writings: either you take your time to make sure it’s perfect, or you put it out fast and iterate publicly, like in open-source development. the first is perfectionism; the second is pragmatism.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'if you consider yourself a serious researcher, it’s essential to read the original sources.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'i really really really cannot stand fake people.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'perhaps one of the things people get most wrong about me is that i have a very capricornian sense of humor about everything.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'one day, it becomes absolutely clear in every thought inside of your brain that the only sane choice left is to simply leave.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'underdogs should always have a chance to win in a fair society. this principle gives us two sociological measures.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'the truth is perfectly symmetric from all sides.', author: 'marina von steinkirch', type: 'friends' },
    // rules of fame series
    { text: 'rule #1 of fame: it\'s a never-ending mixture of excruciating pain and heavy dopamine hits to your ego.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'rule #2 of fame: there will never be any privacy anymore unless you find a way to become unfamous again.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'rule #3 of fame: forget normal dating; and if you want to be safe, forget dating altogether.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'rule #4 of fame: nobody told you, but you are trapped forever with no rest, and if you miss one day of being cool, it will hurt.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'rule #5 of fame: somehow, no matter how hard you try, there will always be someone who hates you or wants to throw you off balance. 100% of the time, it\'s people who are not as talented as you and are jealous. you need to learn how to deal with this or you will go absolutely crazy.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'rule #6 of fame: you will never really know quantitatively how famous you are because there is no such universal scale; you will live guessing.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'rule #7 of fame: the best part will always be the cool friends you make along the way.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'rule #8 of fame: eight words -> endless lil demons trying to get your attention.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'rule #9 of fame: it\'s easier when you are autistic because you are never sure whether people are laughing at you or with you, so you just assume good intentions until it becomes obvious that it\'s time to say f*ck off.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'rule #10 of fame: trust no one, mr. mulder.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'rule #11 of fame: try not to be too careless because it\'s live and everyone is watching.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'rule #12 of fame: before you even realize it, "being famous" is all you do for your entire day, every day, for your entire life.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'rule #13 of fame: sometimes, even when you try your best to be unfamous, it\'s inevitable because you are just a natural.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'rule #14 of fame: some people really work hard to become famous, like it\'s their life goal. for them, everything done in public is a statement. learn from them; it might be easier this way.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'rule #15 of fame: just from analyzing the history and facts, when you become famous, the probability that you will end up dying by suicide has increased by 4%. it\'s just math, deal with it.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'rule #16 of fame: the good news is that there is a 100% probability that one day you will die, and then you will be able to rest in peace forever.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'rule #17 of fame: the days you want to disappear forever are exactly the days you must show up and give your best.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'rule #18 of fame: chin up and keep going with your dreams, one day at a time; you have everything you need to shine and be who you always meant to be.', author: 'marina von steinkirch', type: 'friends' },
    // true love series
    { text: 'rule #1 of true love: you are the king of my world, and you deserve to be treated like a king at all times. likewise, i should be the queen of your world.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'rule #2 of true love: perfect love is infinite, and so should be forgiveness and kindness.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'rule #3 of true love: there should never be a third party, ever. the world is already very good at making you feel less than you are, so no one should ever have to feel paranoid about the one person they choose to love.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'rule #4 of true love: if you are not willing to do your very best to make it last forever, if you do not see this as the last person you will ever love, then why are you wasting everyone’s time?', author: 'marina von steinkirch', type: 'friends' },
    { text: 'rule #5 of true love: real friends, both pocket friends and lifelong friends, are important for everyone.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'rule #6 of true love: privacy is important for everyone. it is both a human right and a human need.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'rule #7 of true love: you will make terrible mistakes. you will change and become a better person by learning from them, and the person who loves you will forgive you for your terrible mistakes.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'rule #8 of true love: love is a precious asset, and you will die in the end, so do not waste time on irrelevance. make every single day count.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'rule #9 of true love: once you find it, your life will change radically, forever. and even if it is scary, it is one of the most natural events in the story of your life.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'rule #10 of true love: love should never replace your purpose, craft, agency, or ambitions. true love leaves room for self-realization, self-improvement, and personal achievement.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'rule #11 of true love: find that person who can see and appreciate every layer of you, with whom your soul never has to be ashamed of its nakedness.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'rule #12 of true love: protect what you cherish from prying eyes. the most precious things are often the ones best kept sacred, away from the world’s noise and interference.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'rule #13 of true love: everything before a perfect union is the journey that leads two souls to find each other. everything after it is where their real story begins, and where all the beautiful things they create together come to life.', author: 'marina von steinkirch', type: 'friends' },
    // even if astrology is not real series
    { text: 'even if astrology is not real #1: we are in the business of making the age of aquarius real.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'even if astrology is not real #2: we love to talk about it because it triggers funny reactions from the squares.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'even if astrology is not real #3: leos sun, moon, and rising are destined to become the collective superintelligent hearts leading humanity.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'even if astrology is not real #4: we crazies are becoming the majority, and we are on a mission to really change the world for the better.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'even if astrology is not real #5: the only way to live is to have a few clearly defined long-term goals and values, and to work obsessively toward them through every cycle of life.', author: 'marina von steinkirch', type: 'friends' },
    // on my dad series
    { text: 'on my father #1: later in life, i learned to feel his presence protecting me. i started seeing his spirit as my own superpower.', author: 'marina von steinkirch', type: 'friends' },
    // ceo series
    { text: 'ceo daily #1: telescope in one eye; microscope in the other eye.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'ceo daily #2: perform today; transform tomorrow.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'ceo daily #3: the small eye, can you do what you do today cheaper, faster, better?', author: 'marina von steinkirch', type: 'friends' },
    { text: 'ceo daily #4: move fast and heal things.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'ceo daily #5: competition means you have a market.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'ceo daily #6: venture capital is neither charity nor niceness. venture capital is a glorified bank, and if you choose wisely, it can also bring the know-how, structure, and network that can help you win. but it\'s still your labor and their capital.', author: 'marina von steinkirch', type: 'friends' },
    { text: 'understanding is compression, problem-solving is search, intuition is pattern-matching.', author: 'marina von steinkirch', type: 'friends' },
];


