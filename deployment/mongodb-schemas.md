# MongoDB Atlas / Mongoose Schema Reference

Below are the production **Mongoose** schemas for all 9 collections requested for standalone MongoDB Atlas deployments (`timestamps: true`, unique indexed slugs).

```ts
import mongoose, { Schema } from 'mongoose';

const ItinerarySchema = new Schema(
  {
    day: { type: Number, required: true },
    title: { type: String, required: true },
    description: { type: String, default: '' },
  },
  { _id: false }
);

export const PackageModel =
  mongoose.models.Package ||
  mongoose.model(
    'Package',
    new Schema(
      {
        title: { type: String, required: true, trim: true, maxlength: 140 },
        slug: { type: String, required: true, unique: true, index: true },
        route: { type: String, default: '' },
        scope: { type: String, enum: ['domestic', 'international'], required: true, index: true },
        destinationSlug: { type: String, index: true },
        destinationName: String,
        categorySlug: { type: String, index: true },
        categoryName: String,
        operatorSlug: { type: String, index: true },
        operatorName: String,
        days: { type: Number, required: true, min: 1 },
        nights: { type: Number, required: true, min: 0 },
        priceFrom: { type: Number, required: true, min: 0 },
        currency: { type: String, default: 'USD' },
        rating: { type: Number, default: 4.8, min: 0, max: 5 },
        reviewCount: { type: Number, default: 0 },
        coverImage: String,
        gallery: { type: [String], default: [] },
        summary: String,
        itinerary: { type: [ItinerarySchema], default: [] },
        inclusions: { type: [String], default: [] },
        exclusions: { type: [String], default: [] },
        published: { type: Boolean, default: true, index: true },
        featured: { type: Boolean, default: false, index: true },
      },
      { timestamps: true }
    )
  );

export const DestinationModel =
  mongoose.models.Destination ||
  mongoose.model(
    'Destination',
    new Schema(
      {
        name: { type: String, required: true },
        slug: { type: String, required: true, unique: true, index: true },
        country: String,
        scope: { type: String, enum: ['domestic', 'international'], required: true },
        tagline: String,
        description: String,
        image: String,
        bestMonths: { type: [String], default: [] },
        highlights: { type: [String], default: [] },
        startingPrice: { type: Number, default: 0 },
        published: { type: Boolean, default: true },
        featured: { type: Boolean, default: false },
      },
      { timestamps: true }
    )
  );

export const CategoryModel =
  mongoose.models.Category ||
  mongoose.model(
    'Category',
    new Schema(
      {
        name: { type: String, required: true },
        slug: { type: String, required: true, unique: true, index: true },
        description: String,
        iconName: { type: String, default: 'Compass' },
        image: String,
        sortOrder: { type: Number, default: 0 },
        published: { type: Boolean, default: true },
        featured: { type: Boolean, default: true },
      },
      { timestamps: true }
    )
  );

export const OperatorModel =
  mongoose.models.Operator ||
  mongoose.model(
    'Operator',
    new Schema(
      {
        name: { type: String, required: true },
        slug: { type: String, required: true, unique: true, index: true },
        location: String,
        specialty: String,
        bio: String,
        logo: String,
        rating: { type: Number, default: 4.8 },
        yearsActive: { type: Number, default: 1 },
        toursCompleted: { type: Number, default: 0 },
        responseTime: String,
        verified: { type: Boolean, default: true },
        published: { type: Boolean, default: true },
        featured: { type: Boolean, default: false },
      },
      { timestamps: true }
    )
  );

export const BlogModel =
  mongoose.models.Blog ||
  mongoose.model(
    'Blog',
    new Schema(
      {
        title: { type: String, required: true },
        slug: { type: String, required: true, unique: true, index: true },
        excerpt: String,
        contentParagraphs: { type: [String], default: [] },
        category: String,
        author: String,
        readMinutes: { type: Number, default: 4 },
        coverImage: String,
        publishedAt: String,
        published: { type: Boolean, default: true },
        featured: { type: Boolean, default: false },
      },
      { timestamps: true }
    )
  );

export const BannerModel =
  mongoose.models.Banner ||
  mongoose.model(
    'Banner',
    new Schema(
      {
        title: { type: String, required: true },
        slug: { type: String, required: true, unique: true, index: true },
        subtitle: String,
        ctaLabel: String,
        ctaHref: String,
        image: String,
        badge: String,
        sortOrder: { type: Number, default: 0 },
        published: { type: Boolean, default: true },
        featured: { type: Boolean, default: true },
      },
      { timestamps: true }
    )
  );

export const FaqModel =
  mongoose.models.Faq ||
  mongoose.model(
    'Faq',
    new Schema(
      {
        question: { type: String, required: true },
        slug: { type: String, required: true, unique: true, index: true },
        answer: { type: String, required: true },
        sortOrder: { type: Number, default: 0 },
        published: { type: Boolean, default: true },
      },
      { timestamps: true }
    )
  );

export const LeadModel =
  mongoose.models.Lead ||
  mongoose.model(
    'Lead',
    new Schema(
      {
        fullName: { type: String, required: true },
        email: { type: String, required: true },
        phone: { type: String, required: true },
        destination: String,
        packageTitle: String,
        packageSlug: String,
        travelDate: String,
        duration: String,
        travelers: { type: Number, default: 2 },
        budget: String,
        message: String,
        source: String,
        status: { type: String, enum: ['new', 'contacted', 'closed'], default: 'new', index: true },
      },
      { timestamps: true }
    )
  );

export const SiteSettingsModel =
  mongoose.models.SiteSettings ||
  mongoose.model(
    'SiteSettings',
    new Schema(
      {
        key: { type: String, default: 'main', unique: true },
        brandName: String,
        logoUrl: String,
        heroTitle: String,
        heroSubtitle: String,
        heroImage: String,
        stats: [{ label: String, value: String, detail: String }],
        contactEmail: String,
        contactPhone: String,
        contactAddress: String,
        officeHours: String,
        facebookUrl: String,
        instagramUrl: String,
        youtubeUrl: String,
        whatsappNumber: String,
      },
      { timestamps: true }
    )
  );
```
