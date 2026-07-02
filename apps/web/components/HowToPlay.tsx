export default function HowToPlay() {
  return (
    <section className="game-card p-4 md:p-8">
      {/* Header */}
      <div className="text-center mb-6 md:mb-10">
        <h2 className="text-xl md:text-2xl font-bold text-white mb-2">How to Play</h2>
        <p className="text-sm md:text-base text-gray-500">Simple rules, big rewards</p>
      </div>

      {/* Steps */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
        {/* Step 1 */}
        <div className="text-center">
          <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-lastoor-primary/10 border border-lastoor-primary/30 flex items-center justify-center mx-auto mb-3 md:mb-4">
            <span className="text-lastoor-primary font-bold text-sm md:text-base">1</span>
          </div>
          <h3 className="font-bold text-white mb-2 text-sm md:text-base">Buy $LASTOOR</h3>
          <p className="text-xs md:text-sm text-gray-500">
            Buy $LASTOOR tokens on PumpSwap meeting the current minimum threshold
          </p>
        </div>

        {/* Step 2 */}
        <div className="text-center">
          <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-lastoor-primary/10 border border-lastoor-primary/30 flex items-center justify-center mx-auto mb-3 md:mb-4">
            <span className="text-lastoor-primary font-bold text-sm md:text-base">2</span>
          </div>
          <h3 className="font-bold text-white mb-2 text-sm md:text-base">Become the Leader</h3>
          <p className="text-xs md:text-sm text-gray-500">
            Any qualifying buy above the current threshold makes you the new leader. As time goes on, the minimum increases to discourage last-second sniping.
          </p>
        </div>

        {/* Step 3 */}
        <div className="text-center">
          <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-lastoor-primary/10 border border-lastoor-primary/30 flex items-center justify-center mx-auto mb-3 md:mb-4">
            <span className="text-lastoor-primary font-bold text-sm md:text-base">3</span>
          </div>
          <h3 className="font-bold text-white mb-2 text-sm md:text-base">Win the Jackpot</h3>
          <p className="text-xs md:text-sm text-gray-500">
            If you&apos;re the leader when the timer hits zero, you win the jackpot!
          </p>
        </div>
      </div>

      {/* Important Note */}
      <div className="mt-6 md:mt-8 p-3 md:p-4 rounded-lg bg-lastoor-secondary/10 border border-lastoor-secondary/30 text-center">
        <p className="text-xs md:text-sm text-lastoor-secondary">
          <span className="font-bold">Important:</span> If you sell your tokens before winning, you lose your leader position!
        </p>
      </div>
    </section>
  );
}
