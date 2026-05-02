import { Injectable, OnModuleInit } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model } from 'mongoose'
import { Product, ProductCategory, ProductDocument } from '../../schemas/product.schema'

@Injectable()
export class ProductsService implements OnModuleInit {
	constructor(@InjectModel(Product.name) private productModel: Model<ProductDocument>) {}

	async onModuleInit() {
		await this.seedProducts()
	}

	async findByCategory(category: ProductCategory): Promise<ProductDocument[]> {
		return this.productModel.find({ category, isAvailable: true })
	}

	async findById(id: string): Promise<ProductDocument> {
		return this.productModel.findById(id)
	}

	async findByName(nameUz: string): Promise<ProductDocument> {
		return this.productModel.findOne({ nameUz })
	}

	private async seedProducts() {
		const count = await this.productModel.countDocuments()
		if (count > 0) return

		const products = [
			// ===== ICHIMLIKLAR =====
			{
				name: 'Coca-Cola',
				nameUz: 'Koka-Kola',
				price: 8000,
				description: 'Sovuq va yangilovchi gazli ichimlik',
				ingredients:
					"Suv, shakar, karbon dioksid, karamel bo'yog'i, fosfor kislota, tabiiy aromatlar",
				imageUrl:
					'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6a/Coca-Cola_logo.png/640px-Coca-Cola_logo.png',
				category: ProductCategory.DRINKS,
			},
			{
				name: 'Fresh Limonad',
				nameUz: 'Yangi Limonad',
				price: 12000,
				description: 'Tabiiy limon sharbatidan tayyorlangan salqin ichimlik',
				ingredients: 'Limon, suv, shakar, nane, muz',
				imageUrl:
					'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6a/Coca-Cola_logo.png/640px-Coca-Cola_logo.png',
				category: ProductCategory.DRINKS,
			},
			{
				name: 'Mango Smoothie',
				nameUz: 'Mango Smusi',
				price: 15000,
				description: 'Yangi mango va yogurt aralashmasi',
				ingredients: 'Mango, yogurt, bal, limon shirasi, muz',
				imageUrl:
					'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6a/Coca-Cola_logo.png/640px-Coca-Cola_logo.png',
				category: ProductCategory.DRINKS,
			},
			// ===== YEGULIKLAR =====
			{
				name: 'Classic Burger',
				nameUz: 'Klassik Burger',
				price: 35000,
				description: "Mol go'shtidan tayyorlangan mazali burger",
				ingredients: "Mol go'shti kotleti, non, pomidor, salat, piyoz, ketchup, mayonez, pendir",
				imageUrl:
					'https://upload.wikimedia.org/wikipedia/commons/thumb/6/62/Barbecue_Food.jpg/640px-Barbecue_Food.jpg',
				category: ProductCategory.FOOD,
			},
			{
				name: 'Margherita Pizza',
				nameUz: 'Margarita Pitsa',
				price: 55000,
				description: 'Klassik italyan pitsasi',
				ingredients: "Bug'doy uni, pomidor sousi, mozzarella pendir, yangi reyxon, zaytun moyi",
				imageUrl:
					'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a3/Eq_it-na_pizza-margherita_sep2005_sml.jpg/640px-Eq_it-na_pizza-margherita_sep2005_sml.jpg',
				category: ProductCategory.FOOD,
			},
			{
				name: 'French Fries',
				nameUz: 'Kartoshka Fri',
				price: 18000,
				description: 'Oltin rang qovurilgan kartoshka',
				ingredients: "Kartoshka, o'simlik yog'i, tuz, paprika, qora qalampir",
				imageUrl:
					'https://upload.wikimedia.org/wikipedia/commons/thumb/6/62/Barbecue_Food.jpg/640px-Barbecue_Food.jpg',
				category: ProductCategory.FOOD,
			},
			{
				name: 'Hot Dog',
				nameUz: 'Hot Dog',
				price: 22000,
				description: 'Issiq sosisili non bilan',
				ingredients: 'Sosiska, uzun non, xantal, ketchup, piyoz, bodring marinad',
				imageUrl:
					'https://upload.wikimedia.org/wikipedia/commons/thumb/6/62/Barbecue_Food.jpg/640px-Barbecue_Food.jpg',
				category: ProductCategory.FOOD,
			},
			// ===== SHIRINLIKLAR =====
			{
				name: 'Chocolate Cake',
				nameUz: 'Shokoladli Tort',
				price: 28000,
				description: "Qo'sh qatlamli yumshoq shokoladli tort",
				ingredients: "Un, shakar, kakao, tuxum, sariyog', sut, vanillin, qoʼpish kukuni",
				imageUrl:
					'https://upload.wikimedia.org/wikipedia/commons/thumb/4/45/A_small_cup_of_coffee.JPG/640px-A_small_cup_of_coffee.JPG',
				category: ProductCategory.SWEETS,
			},
			{
				name: 'Ice Cream',
				nameUz: 'Muzqaymoq',
				price: 12000,
				description: 'Kremli vanil muzqaymoq',
				ingredients: "Sut, qaymoq, shakar, vanillin, tuxum sarig'i",
				imageUrl:
					'https://upload.wikimedia.org/wikipedia/commons/thumb/4/45/A_small_cup_of_coffee.JPG/640px-A_small_cup_of_coffee.JPG',
				category: ProductCategory.SWEETS,
			},
			{
				name: 'Donut',
				nameUz: 'Donut',
				price: 9000,
				description: "Shirinliklar bo'yicha mashhur halqa shaklidagi pirog",
				ingredients: "Un, shakar, tuxum, sut, sariyog', xamirturush, glazur, sprinkles",
				imageUrl:
					'https://upload.wikimedia.org/wikipedia/commons/thumb/4/45/A_small_cup_of_coffee.JPG/640px-A_small_cup_of_coffee.JPG',
				category: ProductCategory.SWEETS,
			},
		]

		await this.productModel.insertMany(products)
		console.log("✅ Mahsulotlar bazaga qo'shildi")
	}
}
