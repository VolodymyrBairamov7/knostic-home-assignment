export interface Store {
    id: number;   
    name: string;      
    location: string;  
    products:  Product[];
    createdAt: string;
}

export interface Product {
    id: number;   
    name: string;      
    category: string;
    price: number;
    quantity: number;
    storeId: number;
    store: Store;
    createdAt: string;
}

export type Paginated<T> = {
    meta: {
        total: number;
        limit: number;
        page: number;
        pages: number;
    };
    data: T[]
}
