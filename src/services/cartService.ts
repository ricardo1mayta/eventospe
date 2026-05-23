const cartItems: string[] = []

const delay = async () =>
  new Promise((resolve) => {
    setTimeout(resolve, 120)
  })

export const cartService = {
  async addTicket(ticketTypeId: string): Promise<number> {
    await delay()
    cartItems.push(ticketTypeId)
    return cartItems.length
  },

  async getCount(): Promise<number> {
    await delay()
    return cartItems.length
  },
}
