import { useEffect, useRef, useState } from 'react'
import { Bot, LoaderCircle, MessageCircle, Send, X } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { addToCart, sendAIMessage } from '@/lib/api'
import { setCart } from '@/store/cartSlice'

const AIChatWidget = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { user, accessToken } = useSelector((state) => state.auth)
  const cartItems = useSelector((state) => state.cart.items)
  const [isOpen, setIsOpen] = useState(false)
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [addingProductId, setAddingProductId] = useState(null)
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hi! How can I help you today?' },
  ])
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  useEffect(() => {
    if (isOpen) inputRef.current?.focus()
  }, [isOpen])

  const sendMessage = async (event) => {
    event.preventDefault()
    const message = input.trim()
    if (!message || isLoading) return

    const history = messages
      .filter((entry) => ['user', 'assistant'].includes(entry.role) && !entry.isError)
      .slice(-12)
      .map(({ role, content }) => ({ role, content }))

    setInput('')
    setMessages((current) => [...current, { role: 'user', content: message }])
    setIsLoading(true)

    try {
      const response = await sendAIMessage(message, history)
      setMessages((current) => [...current, {
        role: 'assistant',
        content: response.message,
        products: response.products,
        action: response.action,
      }])
    } catch (error) {
      setMessages((current) => [
        ...current,
        { role: 'assistant', content: error.message || 'Sorry, I could not respond. Please try again.', isError: true },
      ])
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddToCart = async (product) => {
    if (!user || !accessToken) {
      setIsOpen(false)
      navigate('/login')
      return
    }

    setAddingProductId(product._id)
    try {
      dispatch(setCart(await addToCart(accessToken, product._id)))
      setMessages((current) => [
        ...current,
        { role: 'assistant', content: `Added ${product.productName} to your cart.` },
      ])
    } catch (error) {
      setMessages((current) => [
        ...current,
        { role: 'assistant', content: error.message || 'Could not add that product to your cart.', isError: true },
      ])
    } finally {
      setAddingProductId(null)
    }
  }

  const handleCheckout = () => {
    if (!user || !accessToken) {
      setIsOpen(false)
      navigate('/login')
      return
    }

    if (!cartItems.length) {
      setMessages((current) => [
        ...current,
        { role: 'assistant', content: 'Your cart is empty. Add a product before continuing to checkout.' },
      ])
      return
    }

    setIsOpen(false)
    navigate('/checkout')
  }

  return (
    <div className="fixed bottom-4 right-4 z-[60] flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {isOpen && (
        <section
          aria-label="e-Kart AI assistant"
          className="flex h-[min(70dvh,34rem)] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl border bg-background shadow-2xl"
        >
          <header className="flex items-center justify-between bg-[#171717] px-4 py-3 text-white">
            <div className="flex items-center gap-3">
              <span className="flex size-9 items-center justify-center rounded-full bg-white/10">
                <Bot className="size-5" />
              </span>
              <div>
                <h2 className="text-sm font-semibold">e-Kart Assistant</h2>
                <p className="text-xs text-white/65">Here to help with your shopping</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
              className="rounded-md p-2 text-white/80 hover:bg-white/10 hover:text-white"
            >
              <X className="size-5" />
            </button>
          </header>

          <div
            className="flex-1 space-y-3 overflow-y-auto p-4"
            aria-live="polite"
            aria-relevant="additions text"
          >
            {messages.map((message, index) => (
              <div
                key={`${index}-${message.role}`}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`w-full space-y-2 ${message.role === 'user' ? 'max-w-[85%]' : 'max-w-full'}`}>
                  <p
                    className={`w-fit max-w-full whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2.5 text-sm ${
                      message.role === 'user'
                        ? 'ml-auto rounded-br-md bg-[#171717] text-white'
                        : message.isError
                          ? 'rounded-bl-md bg-destructive/10 text-destructive'
                          : 'rounded-bl-md bg-muted text-foreground'
                    }`}
                  >
                    {message.content}
                  </p>
                  {message.products?.length > 0 && (
                    <div className="grid gap-2">
                      {message.products.map((product) => (
                        <article key={product._id} className="overflow-hidden rounded-xl border bg-card">
                          <div className="flex gap-3 p-3">
                            {product.productImg?.[0]?.url && (
                              <img
                                src={product.productImg[0].url}
                                alt=""
                                className="size-20 shrink-0 rounded-lg bg-muted object-cover"
                              />
                            )}
                            <div className="min-w-0 flex-1">
                              <Link
                                to={`/products/${product._id}`}
                                className="line-clamp-2 text-sm font-semibold hover:underline"
                              >
                                {product.productName}
                              </Link>
                              <p className="mt-1 text-xs text-muted-foreground">
                                {[product.brand, product.category].filter(Boolean).join(' · ')}
                              </p>
                              <p className="mt-1 font-semibold">
                                ₹{Number(product.productPrice).toLocaleString('en-IN')}
                              </p>
                            </div>
                          </div>
                          {product.productDesc && (
                            <p className="line-clamp-2 px-3 text-xs leading-5 text-muted-foreground">
                              {product.productDesc}
                            </p>
                          )}
                          <div className="p-3 pt-2">
                            {user && accessToken ? (
                              <button
                                type="button"
                                disabled={addingProductId !== null}
                                onClick={() => handleAddToCart(product)}
                                className="w-full rounded-lg bg-[#171717] px-3 py-2 text-sm font-medium text-white hover:bg-black disabled:cursor-not-allowed disabled:opacity-60"
                              >
                                {addingProductId === product._id ? 'Adding...' : 'Add to cart'}
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleAddToCart(product)}
                                className="w-full rounded-lg bg-[#171717] px-3 py-2 text-sm font-medium text-white hover:bg-black"
                              >
                                Log in to add
                              </button>
                            )}
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                  {message.action === 'checkout' && (
                    <button
                      type="button"
                      onClick={handleCheckout}
                      className="rounded-lg bg-[#d90072] px-3 py-2 text-sm font-semibold text-white hover:bg-[#b80060]"
                    >
                      Continue to checkout
                    </button>
                  )}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start" role="status" aria-label="Assistant is responding">
                <div className="flex items-center gap-2 rounded-2xl rounded-bl-md bg-muted px-3.5 py-2.5 text-sm text-muted-foreground">
                  <LoaderCircle className="size-4 animate-spin" />
                  Thinking...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={sendMessage} className="flex items-end gap-2 border-t p-3">
            <label htmlFor="ai-chat-message" className="sr-only">Message the e-Kart assistant</label>
            <textarea
              ref={inputRef}
              id="ai-chat-message"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault()
                  event.currentTarget.form?.requestSubmit()
                }
              }}
              placeholder="Ask us anything..."
              rows={1}
              maxLength={2000}
              className="max-h-28 min-h-10 min-w-0 flex-1 resize-y rounded-lg border border-input bg-background px-3 py-2.5 text-sm outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-ring/40"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              aria-label="Send message"
              className="flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#171717] px-3 text-sm font-medium text-white transition-colors hover:bg-black disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send className="size-4" />
              <span>Send</span>
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-label={isOpen ? 'Close AI assistant' : 'Open AI assistant'}
        className="flex size-14 items-center justify-center rounded-full bg-[#d90072] text-white shadow-lg transition-transform hover:scale-105 hover:bg-[#b80060] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d90072]"
      >
        {isOpen ? <X className="size-6" /> : <MessageCircle className="size-6" />}
      </button>
    </div>
  )
}

export default AIChatWidget
