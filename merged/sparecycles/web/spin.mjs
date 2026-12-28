import {$, el, link, setHash} from './ui.mjs'
import {races, position, readSpin} from './spin-model.mjs'

export function spinGame(records, compare, pauseClock) {
  const trials = races(records)
  const slider = $('spin-time'), replay = $('spin-replay')
  let index = 0, answer = false, progress = 1, frame = null
  const faces = ['A','B'].map(letter => {
    const face = $('spin-face').content.firstElementChild.cloneNode(true)
    face.querySelector('span').textContent = letter
    $('spin-pair').append(face)
    return face
  })

  function stop() {
    if (frame !== null) cancelAnimationFrame(frame)
    frame = null
    replay.textContent = progress < 1 ? '▶︎ Continue' : '▶︎ Replay in 6 s'
  }

  function paint(fraction) {
    const {ms, turns} = position(trials[index], fraction)
    progress = fraction
    slider.value = Math.round(progress * 1000)
    $('spin-ms').textContent = ms.toFixed(2) + ' ms'
    slider.setAttribute('aria-valuetext', ms.toFixed(2)+' milliseconds. A '+turns[0].toFixed(2)+' turns, B '+turns[1].toFixed(2)+' turns')
    faces.forEach((face,i) => {
      const visible = answer || i === 0
      const value = visible ? turns[i] : 0
      const arc = value > 0 && Number.isInteger(value) ? 1 : value % 1
      face.querySelector('.spin-rotor').setAttribute('transform', 'rotate(' + (value * 360) + ' 100 100)')
      face.querySelector('.spin-progress').setAttribute('stroke-dasharray',arc+' 1')
      face.querySelector('.spin-total').textContent = !visible ? '? turns' :
        value === 1 ? '1 turn' : value.toFixed(2)+' turns'
    })
  }

  replay.onclick = () => {
    if (frame !== null) { stop(); return }
    pauseClock()
    if (progress === 1) paint(0)
    const start = performance.now() - progress * 6000
    replay.textContent = 'Ⅱ Pause'
    function advance(now) {
      paint(Math.min(1, Math.max(0, (now - start)/6000)))
      if (progress === 1) stop()
      else frame = requestAnimationFrame(advance)
    }
    frame = requestAnimationFrame(advance)
  }
  slider.oninput = () => { paint(Number(slider.value)/1000); stop() }
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop() })
  $('play').addEventListener('click', stop)

  function fragment() {
    return 'spin='+trials[index].id+'&view='+(answer ? 'answer' : 'play')
  }
  function render(guess) {
    stop()
    const {a,b,ratio,choices,duration,answer: correct} = trials[index]
    const title = $('spin-title')
    $('spin').hidden = false
    title.textContent = answer ? 'B turns '+ratio.toFixed(2)+' times' : 'Star A spins once. How many turns for B?'
    const feedback = guess == null ? '' : guess === correct ? 'You got it! ' : 'You picked '+guess+'. '
    $('spin-result').textContent = answer ?
      feedback+'Slide through '+duration.toFixed(2)+' milliseconds or replay the race.' :
      'Pick the closest number. Then watch them spin in slow motion.'
    $('spin-picks').hidden = answer
    $('spin-picks').replaceChildren(...choices.map(value => {
      const button = el('button',value)
      button.type = 'button'
      button.setAttribute('aria-label', value+(value===1?' turn':' turns'))
      button.onclick = () => {
        answer = true
        render(value)
        setHash(fragment())
        title.focus({preventScroll:true})
      }
      return button
    }))
    for (const id of ['spin-controls','spin-next','spin-reset']) $(id).hidden = !answer
    $('spin-share').textContent = answer ? 'Copy result' : 'Copy challenge'
    $('spin-open').href = '#compare='+a.id+','+b.id
    $('spin-sources').replaceChildren()
    faces.forEach((face,i) => {
      const star = i === 0 ? a : b
      const short = star.what.replace(/^PSR /,'')
      face.querySelector('small').textContent = short
      face.querySelector('.spin-speed').textContent = star.spin+' turns/sec'
      const record = el('a', star.what)
      record.href = '#story='+star.id
      $('spin-sources').append(record,' · ',link('AEI announcement, '+star.date, star.source),el('br'))
    })
    $('spin-method').textContent = 'Divide B’s speed by A’s speed to get the number of turns in one spin of A.'+
      (answer ? ' Here '+b.spin+' ÷ '+a.spin+' ≈ '+ratio.toFixed(2)+'. The closest whole number is '+correct+'.' : '')
    paint(1)
    stop()
  }
  function goNext(step) {
    index = (index + step) % trials.length
    answer = false
    render()
    setHash(fragment())
    $('spin-title').focus({preventScroll:true})
    if ($('spin').getBoundingClientRect().top < 0) window.scrollTo(0,0)
  }
  $('spin-next').onclick = () => goNext(1)
  $('spin-reset').onclick = () => goNext(0)
  $('spin-share').onclick = async () => {
    setHash(fragment())
    try {
      await navigator.clipboard.writeText(location.href)
      $('spin-share').textContent = 'Link copied'
    } catch {
      $('spin-share').textContent = 'Copy the page address'
    }
  }
  $('spin-open').onclick = e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    stop()
    compare(trials[index].id.split(','))
    $('console').scrollIntoView({block:'start'})
    $('a').focus({preventScroll:true})
  }
  return hash => {
    stop()
    const state = readSpin(hash,trials)
    if (!state) {
      $('spin').hidden = true
      return
    }
    index = state.index
    answer = state.answer
    render()
  }
}
