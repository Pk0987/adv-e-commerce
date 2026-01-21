import { Component, inject } from '@angular/core';
import { AsyncPipe, CurrencyPipe } from '@angular/common';
import { ProductService } from '../../core/services/product.service';
import { OAuthService } from 'angular-oauth2-oidc';
import { Product } from '../../core/models/product.model';
import { Observable, of, catchError } from 'rxjs';

@Component({
  selector: 'app-product-list',
  imports: [AsyncPipe, CurrencyPipe],
  templateUrl: './product-list.html',
  styleUrl: './product-list.css',
})
export class ProductList {
  private productService = inject(ProductService);
  private oauthService = inject(OAuthService);

  products$: Observable<Product[]> = of([]);

  constructor() {
    if (this.isLoggedIn) {
      this.refresh();
    }
  }

  refresh() {
    this.products$ = this.productService.getProducts().pipe(
      catchError(err => {
        console.error('Error fetching products', err);
        return of([]);
      })
    );
  }

  get isLoggedIn() {
    return this.oauthService.hasValidAccessToken();
  }

  buy(product: Product) {
    alert('Ordering logic not implemented yet for: ' + product.name);
  }
}
